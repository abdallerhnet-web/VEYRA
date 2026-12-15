"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient, getUserId } from "@/lib/supabase/server";
import { SITE_URL } from "@/lib/env";
import { getToken } from "@/lib/coingecko";
import { isAddress } from "@/lib/solana";
import { IMAGE_TYPES, MAX_IMAGE_BYTES, safeNext, slugify, USERNAME_RE, validateRoom } from "@/lib/validation";

export type FormState = { error?: string; message?: string };

const text = (form: FormData, key: string) => String(form.get(key) ?? "").trim();

export async function authenticate(_: FormState, form: FormData): Promise<FormState> {
  const email = text(form, "email");
  const password = String(form.get("password") ?? "");
  const next = safeNext(form.get("next"));
  if (!email || password.length < 8) return { error: "Enter your email and a password of at least 8 characters." };

  const supabase = await createClient();
  if (form.get("mode") === "signup") {
    if (form.get("adult") !== "on") return { error: "You must be 18 or older and accept the Terms to join VEYRA." };
    const username = text(form, "username").toLowerCase();
    if (!USERNAME_RE.test(username)) return { error: "Username must be 3–20 letters, numbers or underscores." };
    if (password !== String(form.get("confirm") ?? "")) return { error: "The two passwords do not match." };
    const taken = await supabase.from("profiles").select("id").eq("username", username).maybeSingle();
    if (taken.data) return { error: "That username is taken. Try another." };
    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: { data: { username }, emailRedirectTo: `${SITE_URL}/auth/confirm?next=${encodeURIComponent(next)}` },
    });
    if (error) return { error: error.message };
    if (!data.session) return { message: "Check your email to confirm your account." };
  } else {
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) return { error: error.message };
  }
  revalidatePath("/", "layout");
  redirect(next);
}

export async function signOut() {
  const supabase = await createClient();
  await supabase.auth.signOut();
  revalidatePath("/", "layout");
  redirect("/");
}

export async function updateUsername(_: FormState, form: FormData): Promise<FormState> {
  const userId = await getUserId();
  if (!userId) redirect("/login?next=/profile");
  const username = text(form, "username").toLowerCase();
  if (!USERNAME_RE.test(username)) return { error: "Use 3–20 lowercase letters, numbers or underscores." };
  const supabase = await createClient();
  const { error } = await supabase.from("profiles").update({ username }).eq("id", userId);
  if (error) return { error: error.code === "23505" ? "That username is taken." : "Could not save. Try again." };
  revalidatePath("/", "layout");
  return { message: "Saved." };
}

export async function createRoom(_: FormState, form: FormData): Promise<FormState> {
  const userId = await getUserId();
  if (!userId) redirect("/login?next=/rooms/new");
  const name = text(form, "name");
  const description = text(form, "description");
  const invalid = validateRoom(name, description);
  if (invalid) return { error: invalid };

  const supabase = await createClient();
  let imagePath: string | null = null;
  const file = form.get("image");
  if (file instanceof File && file.size > 0) {
    const ext = IMAGE_TYPES[file.type];
    if (!ext || file.size > MAX_IMAGE_BYTES) return { error: "Image must be PNG, JPG or WebP, up to 2 MB." };
    imagePath = `${userId}/${randomUUID()}.${ext}`;
    const { error } = await supabase.storage.from("room-images").upload(imagePath, file, { contentType: file.type });
    if (error) return { error: "Image upload failed. Try again." };
  }

  const slug = slugify(name, randomUUID().slice(0, 6));
  const { error } = await supabase.from("rooms").insert({
    slug,
    name,
    description,
    image_path: imagePath,
    is_private: form.get("visibility") === "private",
    owner_id: userId,
  });
  if (error) return { error: "Could not create the room. Try again." };
  revalidatePath("/");
  redirect(`/r/${slug}`);
}

export async function joinRoom(_: FormState, form: FormData): Promise<FormState> {
  const userId = await getUserId();
  const slug = text(form, "slug");
  if (!userId) redirect(`/login?next=${encodeURIComponent(`/r/${slug}`)}`);
  const supabase = await createClient();
  const { error } = await supabase.from("room_members").insert({ room_id: text(form, "roomId"), user_id: userId });
  if (error && error.code !== "23505") return { error: "Could not join this room." };
  revalidatePath("/", "layout");
  return {};
}

export async function leaveRoom(_: FormState, form: FormData): Promise<FormState> {
  const userId = await getUserId();
  if (!userId) redirect("/login");
  const supabase = await createClient();
  const { error } = await supabase
    .from("room_members")
    .delete()
    .eq("room_id", text(form, "roomId"))
    .eq("user_id", userId);
  if (error) return { error: "Could not leave. Try again." };
  revalidatePath("/", "layout");
  redirect("/");
}

export async function joinByInvite(_: FormState, form: FormData): Promise<FormState> {
  const code = text(form, "code");
  if (!(await getUserId())) redirect(`/login?next=${encodeURIComponent(`/invite/${code}`)}`);
  const supabase = await createClient();
  const { data: slug, error } = await supabase.rpc("join_room_by_invite", { invite_code: code });
  if (error || !slug) return { error: "This invite link is no longer valid." };
  revalidatePath("/", "layout");
  redirect(`/r/${slug}`);
}

export async function resetInvite(_: FormState, form: FormData): Promise<FormState> {
  const supabase = await createClient();
  const { error } = await supabase.rpc("rotate_invite", { target: text(form, "roomId") });
  if (error) return { error: "Could not reset the link." };
  revalidatePath("/r/[slug]", "page");
  return { message: "New link created. The old one no longer works." };
}

export async function shareIdea(_: FormState, form: FormData): Promise<FormState> {
  const userId = await getUserId();
  const mint = text(form, "mint");
  if (!userId) redirect("/login?next=/tokens");
  const roomId = text(form, "roomId");
  const outlook = text(form, "outlook");
  const reasoning = text(form, "reasoning");
  if (!isAddress(mint) || !["bullish", "bearish"].includes(outlook)) return { error: "Invalid idea." };
  if (reasoning.length < 10 || reasoning.length > 1000) return { error: "Explain your reasoning in 10 to 1000 characters." };
  const token = await getToken(mint);
  if (token.error !== undefined) return { error: token.error };
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("trade_ideas")
    .insert({ room_id: roomId, author_id: userId, mint, outlook, reasoning })
    .select("id")
    .single();
  if (error) return { error: "Could not share. Are you still a member of that room?" };
  revalidatePath("/", "layout");
  redirect(`/ideas/${data.id}`);
}

export async function addComment(_: FormState, form: FormData): Promise<FormState> {
  const userId = await getUserId();
  const ideaId = text(form, "ideaId");
  if (!userId) redirect(`/login?next=${encodeURIComponent(`/ideas/${ideaId}`)}`);
  const body = text(form, "body");
  if (!body || body.length > 500) return { error: "Comments must be 1 to 500 characters." };
  const supabase = await createClient();
  const { error } = await supabase.from("idea_comments").insert({ idea_id: ideaId, author_id: userId, body });
  if (error) return { error: "Could not post the comment." };
  revalidatePath("/ideas/[id]", "page");
  return {};
}

export async function removeIdea(_: FormState, form: FormData): Promise<FormState> {
  const supabase = await createClient();
  const { data, error } = await supabase.from("trade_ideas").delete().eq("id", text(form, "ideaId")).select("id");
  if (error || !data.length) return { error: "Could not delete the idea." };
  revalidatePath("/", "layout");
  redirect(`/r/${text(form, "slug")}`);
}

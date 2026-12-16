import { redirect } from "next/navigation";
import { signOut, updateUsername } from "@/app/actions";
import { ActionForm, Submit } from "@/components/ActionForm";
import { Empty, ROOM_COLUMNS, RoomList, type RoomSummary } from "@/components/RoomList";
import { IDEA_COLUMNS, IdeaList, type Idea } from "@/components/IdeaList";
import { isConfigured } from "@/lib/env";
import { createClient, getUserId } from "@/lib/supabase/server";

export const metadata = { title: "Profile" };

export default async function Profile() {
  if (!isConfigured) return null;
  const userId = await getUserId();
  if (!userId) redirect("/login?next=/profile");

  const supabase = await createClient();
  const [profile, memberships, ideas] = await Promise.all([
    supabase.from("profiles").select("username").eq("id", userId).single(),
    supabase.from("room_members").select(`role, room:rooms(${ROOM_COLUMNS})`).eq("user_id", userId),
    supabase.from("trade_ideas").select(IDEA_COLUMNS).eq("author_id", userId).order("created_at", { ascending: false }).limit(20),
  ]);
  if (profile.error || memberships.error) throw new Error("Could not load profile");

  const rows = memberships.data as unknown as { role: string; room: RoomSummary }[];
  const created = rows.filter((r) => r.role === "owner").map((r) => r.room);
  const joined = rows.filter((r) => r.role === "member").map((r) => r.room);

  return (
    <>
      <h1 className="text-4xl leading-[1.08] font-light tracking-tight">@{profile.data.username}</h1>
      <a href={`/u/${profile.data.username}`} className="text-sm text-accent">View public profile and call record</a>
      <ActionForm action={updateUsername} className="space-y-2">
        <label className="block"><span className="label">Username</span>
          <input name="username" defaultValue={profile.data.username} required pattern="[a-z0-9_]{3,20}" autoCapitalize="none" className="input" /></label>
        <Submit variant="ghost">Save username</Submit>
      </ActionForm>
      <section className="space-y-3">
        <h2 className="font-semibold">Rooms you created</h2>
        {created.length ? <RoomList rooms={created} /> : <Empty>You have not created a room.</Empty>}
      </section>
      <section className="space-y-3">
        <h2 className="font-semibold">Rooms you joined</h2>
        {joined.length ? <RoomList rooms={joined} /> : <Empty>You have not joined any rooms.</Empty>}
      </section>
      <section className="space-y-3">
        <h2 className="font-semibold">Ideas you shared</h2>
        {ideas.error ? (
          <p role="alert" className="text-sm text-down">Could not load ideas.</p>
        ) : ideas.data.length ? (
          <IdeaList ideas={ideas.data as unknown as Idea[]} />
        ) : (
          <Empty>You have not shared an idea.</Empty>
        )}
      </section>
      <form action={signOut}><button className="btn-ghost">Sign out</button></form>
    </>
  );
}

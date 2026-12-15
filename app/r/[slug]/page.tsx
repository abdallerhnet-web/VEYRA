import { notFound } from "next/navigation";
import { joinRoom, leaveRoom, resetInvite } from "@/app/actions";
import { ActionForm, Submit } from "@/components/ActionForm";
import { RoomAvatar } from "@/components/RoomAvatar";
import { Empty, members, ROOM_COLUMNS } from "@/components/RoomList";
import { ShareLink } from "@/components/ShareLink";
import { IDEA_COLUMNS, IdeaList, type Idea } from "@/components/IdeaList";
import Link from "next/link";
import { isConfigured, SITE_URL } from "@/lib/env";
import { createClient, getUserId } from "@/lib/supabase/server";

export default async function Room({ params }: { params: Promise<{ slug: string }> }) {
  if (!isConfigured) return null;
  const { slug } = await params;
  const supabase = await createClient();
  const userId = await getUserId();

  // RLS returns nothing for private rooms the viewer has not joined.
  const { data: room, error } = await supabase
    .from("rooms")
    .select(`${ROOM_COLUMNS}, owner_id, owner:profiles!rooms_owner_id_fkey(username)`)
    .eq("slug", slug)
    .maybeSingle();
  if (error) throw new Error("Could not load room");
  if (!room) notFound();

  const isOwner = room.owner_id === userId;
  const [membership, invite, people, ideas] = await Promise.all([
    userId
      ? supabase.from("room_members").select("role").eq("room_id", room.id).eq("user_id", userId).maybeSingle()
      : null,
    isOwner ? supabase.from("room_invites").select("code").eq("room_id", room.id).maybeSingle() : null,
    supabase
      .from("room_members")
      .select("user_id, role, profile:profiles(username)")
      .eq("room_id", room.id)
      .order("joined_at")
      .limit(30),
    supabase.from("trade_ideas").select(IDEA_COLUMNS).eq("room_id", room.id).order("created_at", { ascending: false }).limit(30),
  ]);
  if (membership?.error || invite?.error || people.error) throw new Error("Could not load room details");

  const isMember = Boolean(membership?.data);
  const name = (value: unknown) => (value as { username: string } | null)?.username ?? "unknown";
  const inviteCode = invite?.data?.code as string | undefined;

  return (
    <>
      <section className="flex items-start gap-4">
        <RoomAvatar name={room.name} path={room.image_path} size={72} />
        <div className="min-w-0 space-y-1">
          <h1 className="text-4xl leading-[1.08] font-light tracking-tight break-words">{room.name}</h1>
          <p className="text-sm text-muted">
            by @{name(room.owner)} · {members(room.member_count)} · {room.is_private ? "Private" : "Public"}
          </p>
        </div>
      </section>
      {room.description && <p className="whitespace-pre-wrap break-words text-muted">{room.description}</p>}

      {!isMember && (
        <ActionForm action={joinRoom} className="space-y-2">
          <input type="hidden" name="roomId" value={room.id} />
          <input type="hidden" name="slug" value={room.slug} />
          <Submit>{userId ? "Join room" : "Sign in to join"}</Submit>
        </ActionForm>
      )}

      {isOwner && inviteCode && room.is_private ? (
        <section className="card space-y-3">
          <h2 className="font-semibold">Invite link</h2>
          <ShareLink url={`${SITE_URL}/invite/${inviteCode}`} />
          <p className="text-xs text-muted">Anyone with this link can join.</p>
          <ActionForm action={resetInvite} className="space-y-2">
            <input type="hidden" name="roomId" value={room.id} />
            <Submit variant="ghost">Reset link</Submit>
          </ActionForm>
        </section>
      ) : !room.is_private ? (
        <section className="space-y-2">
          <h2 className="font-semibold">Share this room</h2>
          <ShareLink url={`${SITE_URL}/r/${room.slug}`} />
        </section>
      ) : null}

      <section className="space-y-3">
        <h2 className="font-semibold">Trade ideas</h2>
        {isMember && <Link href="/tokens" className="btn-primary">Find a token to share</Link>}
        {ideas.error ? (
          <p role="alert" className="text-sm text-down">Could not load ideas.</p>
        ) : ideas.data.length ? (
          <IdeaList ideas={ideas.data as unknown as Idea[]} />
        ) : (
          <Empty>No trade ideas yet.</Empty>
        )}
      </section>

      <section className="space-y-3">
        <h2 className="font-semibold">Members</h2>
        <ul className="card divide-y divide-line py-0">
          {people.data.map((person) => (
            <li key={person.user_id} className="flex justify-between py-3 text-sm">
              <span>@{name(person.profile)}</span>
              {person.role === "owner" && <span className="text-accent">Creator</span>}
            </li>
          ))}
        </ul>
        {room.member_count > people.data.length && (
          <p className="text-xs text-muted">Showing the first {people.data.length}.</p>
        )}
      </section>

      {isMember && !isOwner && (
        <ActionForm action={leaveRoom} className="space-y-2">
          <input type="hidden" name="roomId" value={room.id} />
          <Submit variant="ghost">Leave room</Submit>
        </ActionForm>
      )}
    </>
  );
}

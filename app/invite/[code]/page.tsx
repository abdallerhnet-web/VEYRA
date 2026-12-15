import { joinByInvite } from "@/app/actions";
import { ActionForm, Submit } from "@/components/ActionForm";
import { RoomAvatar } from "@/components/RoomAvatar";
import { members } from "@/components/RoomList";
import { isConfigured } from "@/lib/env";
import { createClient } from "@/lib/supabase/server";

export const metadata = { title: "Invite", robots: { index: false }, referrer: "no-referrer" as const };

export default async function Invite({ params }: { params: Promise<{ code: string }> }) {
  if (!isConfigured) return null;
  const { code } = await params;
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("get_invite_preview", { invite_code: code });
  if (error) throw new Error("Could not load invite");
  const room = data?.[0] as { name: string; description: string; image_path: string | null; member_count: number } | undefined;

  if (!room) return <p className="card text-center text-muted">This invite link is no longer valid. Ask the room creator for a new one.</p>;

  return (
    <div className="card mx-auto flex max-w-sm flex-col items-center gap-3 py-8 text-center">
      <RoomAvatar name={room.name} path={room.image_path} size={72} />
      <p className="text-sm text-muted">You are invited to</p>
      <h1 className="text-4xl leading-[1.08] font-light tracking-tight break-words">{room.name}</h1>
      {room.description && <p className="text-sm text-muted break-words">{room.description}</p>}
      <p className="text-xs text-muted">{members(room.member_count)}</p>
      <ActionForm action={joinByInvite} className="space-y-2">
        <input type="hidden" name="code" value={code} />
        <Submit>Accept invite</Submit>
      </ActionForm>
    </div>
  );
}

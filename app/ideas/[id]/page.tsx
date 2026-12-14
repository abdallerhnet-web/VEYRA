import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { addComment, removeIdea } from "@/app/actions";
import { ActionForm, Submit } from "@/components/ActionForm";
import { IDEA_COLUMNS, IdeaList, when, type Idea } from "@/components/IdeaList";
import { Empty } from "@/components/RoomList";
import { isConfigured } from "@/lib/env";
import { createClient, getUserId } from "@/lib/supabase/server";

export const metadata = { title: "Trade idea" };

export default async function IdeaPage({ params }: { params: Promise<{ id: string }> }) {
  if (!isConfigured) redirect("/");
  const { id } = await params;
  if (!/^[0-9a-f-]{36}$/.test(id)) notFound();
  const supabase = await createClient();
  const userId = await getUserId();
  const { data, error } = await supabase
    .from("trade_ideas")
    .select(`${IDEA_COLUMNS}, author_id, room_id, room:rooms(slug, name, owner_id)`)
    .eq("id", id)
    .maybeSingle();
  if (error) throw new Error("Could not load idea");
  if (!data) notFound();

  const idea = data as unknown as Idea & { author_id: string; room_id: string; room: { slug: string; name: string; owner_id: string } };
  const [comments, membership] = await Promise.all([
    supabase
      .from("idea_comments")
      .select("id, body, created_at, author:profiles!idea_comments_author_id_fkey(username)")
      .eq("idea_id", id)
      .order("created_at")
      .limit(200),
    userId ? supabase.from("room_members").select("role").eq("room_id", idea.room_id).eq("user_id", userId).maybeSingle() : null,
  ]);
  if (comments.error) throw new Error("Could not load comments");
  const list = comments.data as unknown as { id: string; body: string; created_at: string; author: { username: string } | null }[];
  const canRemove = userId !== null && (userId === idea.author_id || userId === idea.room.owner_id);

  return (
    <>
      <Link href={`/r/${idea.room.slug}`} className="text-sm text-accent">← {idea.room.name}</Link>
      <IdeaList ideas={[idea]} />
      <p className="whitespace-pre-wrap break-words">{idea.reasoning}</p>
      <Link href={`/tokens/${idea.mint}`} className="btn-primary">Research and swap</Link>
      <section className="space-y-3">
        <h2 className="font-semibold">Discussion</h2>
        {list.length === 0 && <Empty>No comments yet.</Empty>}
        <ul className="space-y-2">
          {list.map((c) => (
            <li key={c.id} className="card space-y-1">
              <p className="text-xs text-muted">@{c.author?.username ?? "unknown"} · {when(c.created_at)}</p>
              <p className="whitespace-pre-wrap break-words text-sm">{c.body}</p>
            </li>
          ))}
        </ul>
        {membership?.data ? (
          <ActionForm key={list.length} action={addComment} className="space-y-2">
            <input type="hidden" name="ideaId" value={id} />
            <textarea name="body" required maxLength={500} rows={2} aria-label="Comment" placeholder="Add a comment" className="input" />
            <Submit>Comment</Submit>
          </ActionForm>
        ) : (
          <p className="text-sm text-muted">Join the room to comment.</p>
        )}
      </section>
      {canRemove && (
        <ActionForm action={removeIdea} className="space-y-2">
          <input type="hidden" name="ideaId" value={id} />
          <input type="hidden" name="slug" value={idea.room.slug} />
          <Submit variant="ghost">Delete idea</Submit>
        </ActionForm>
      )}
    </>
  );
}

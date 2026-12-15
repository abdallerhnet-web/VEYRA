import Link from "next/link";
import { IDEA_COLUMNS, IdeaList, type Idea } from "@/components/IdeaList";
import { Empty, ROOM_COLUMNS, RoomList } from "@/components/RoomList";
import { isConfigured } from "@/lib/env";
import { createClient } from "@/lib/supabase/server";
import { searchTerm } from "@/lib/validation";

export const metadata = { title: "Discover" };

export default async function Discover({ searchParams }: { searchParams: Promise<{ q?: string }> }) {
  if (!isConfigured) return null;
  const q = searchTerm((await searchParams).q);
  const supabase = await createClient();
  let query = supabase
    .from("rooms")
    .select(ROOM_COLUMNS)
    .eq("is_private", false)
    .order("member_count", { ascending: false })
    .order("created_at", { ascending: false })
    .limit(20);
  if (q) query = query.ilike("name", `%${q}%`);
  const { data: rooms, error } = await query;
  if (error) throw new Error("Could not load rooms");
  const recent = q
    ? null
    : await supabase
        .from("trade_ideas")
        .select(`${IDEA_COLUMNS}, room:rooms!inner(name, is_private)`)
        .eq("room.is_private", false)
        .order("created_at", { ascending: false })
        .limit(5);

  return (
    <>
      <section className="space-y-3 pt-2">
        <h1 className="text-5xl leading-[1.04] font-light tracking-tight">Discover rooms</h1>
        <p className="max-w-md text-lg font-light text-muted">Join a community, share token research and swap from your own wallet.</p>
      </section>
      <form action="/discover" role="search" className="glass flex items-center gap-2 rounded-full py-1.5 pr-1.5 pl-5 focus-within:border-accent focus-within:ring-4 focus-within:ring-accent/20">
        <input name="q" defaultValue={q} placeholder="Search rooms" aria-label="Search rooms" className="min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-muted" />
        <button className="btn-primary min-h-10 px-5 text-sm">Search</button>
      </form>
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="text-xl font-medium">{q ? `Results for “${q}”` : "Popular rooms"}</h2>
          <Link href="/rooms/new" className="text-sm font-medium text-accent">New room</Link>
        </div>
        {rooms.length ? <RoomList rooms={rooms} /> : (
          <Empty>{q ? "No public rooms match that search." : "No public rooms yet. Create the first one."}</Empty>
        )}
      </section>
      {recent && (
        <section className="space-y-3">
          <h2 className="text-xl font-medium">Recent trade ideas</h2>
          {recent.error ? (
            <p role="alert" className="text-sm text-down">Could not load ideas.</p>
          ) : recent.data.length ? (
            <IdeaList ideas={recent.data as unknown as Idea[]} />
          ) : (
            <Empty>No ideas shared yet.</Empty>
          )}
        </section>
      )}
    </>
  );
}

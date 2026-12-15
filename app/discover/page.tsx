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
      <section className="space-y-2 pt-2">
        <h1 className="text-4xl leading-[1.05] font-semibold sm:text-5xl">Discover together.<br />Learn together.<br /><span className="text-muted">Trade independently.</span></h1>
        <p className="max-w-md text-muted">Share token research with your community, check the live data, and swap from your own wallet.</p>
      </section>
      <form action="/discover" className="flex gap-2" role="search">
        <input name="q" defaultValue={q} placeholder="Search rooms" aria-label="Search rooms" className="input min-w-0 flex-1" />
        <button className="btn-ghost">Search</button>
      </form>
      <section className="space-y-3">
        <div className="flex items-center justify-between">
          <h2 className="font-semibold">{q ? `Results for “${q}”` : "Popular rooms"}</h2>
          <Link href="/rooms/new" className="text-sm font-medium text-accent">New room</Link>
        </div>
        {rooms.length ? <RoomList rooms={rooms} /> : (
          <Empty>{q ? "No public rooms match that search." : "No public rooms yet. Create the first one."}</Empty>
        )}
      </section>
      {recent && (
        <section className="space-y-3">
          <h2 className="font-semibold">Recent trade ideas</h2>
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

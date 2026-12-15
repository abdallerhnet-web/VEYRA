import Link from "next/link";
import { RoomAvatar } from "./RoomAvatar";

export type RoomSummary = {
  id: string;
  slug: string;
  name: string;
  description: string;
  image_path: string | null;
  member_count: number;
  is_private: boolean;
};

export const ROOM_COLUMNS = "id, slug, name, description, image_path, member_count, is_private";

export const members = (n: number) => `${n} ${n === 1 ? "member" : "members"}`;

export function RoomList({ rooms }: { rooms: RoomSummary[] }) {
  return (
    <ul className="divide-y divide-line border-y border-line">
      {rooms.map((room) => (
        <li key={room.id}>
          <Link href={`/r/${room.slug}`} className="flex items-center gap-3.5 py-3.5 transition-colors hover:bg-surface/60">
            <RoomAvatar name={room.name} path={room.image_path} />
            <span className="min-w-0 flex-1">
              <span className="block truncate font-medium">{room.name}</span>
              <span className="block truncate text-sm text-muted">{room.description || "No description yet"}</span>
            </span>
            <span className="shrink-0 text-right text-xs text-muted">
              <span className="num block text-sm text-ink">{room.member_count}</span>
              {room.is_private ? "private" : room.member_count === 1 ? "member" : "members"}
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

export function Empty({ children }: { children: React.ReactNode }) {
  return <p className="rounded-3xl border border-white/10 bg-white/[0.03] py-8 text-center text-sm text-muted">{children}</p>;
}

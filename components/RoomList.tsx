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
    <ul className="grid grid-cols-1 gap-2 sm:grid-cols-2">
      {rooms.map((room) => (
        <li key={room.id}>
          <Link href={`/r/${room.slug}`} className="card flex items-center gap-3 transition-colors hover:border-accent/50">
            <RoomAvatar name={room.name} path={room.image_path} />
            <span className="min-w-0 flex-1">
              <span className="block truncate font-medium">{room.name}</span>
              <span className="block truncate text-sm text-muted">{room.description || "No description yet"}</span>
              <span className="mt-1 block text-xs text-muted">
                {members(room.member_count)}
                {room.is_private && " · Private"}
              </span>
            </span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

export function Empty({ children }: { children: React.ReactNode }) {
  return <p className="card border-dashed py-8 text-center text-sm text-muted">{children}</p>;
}

import { imageUrl } from "@/lib/env";

export function RoomAvatar({ name, path, size = 48 }: { name: string; path: string | null; size?: number }) {
  const style = { width: size, height: size };
  return path ? (
    // Plain img: user uploads are already capped at 2 MB.
    // eslint-disable-next-line @next/next/no-img-element
    <img src={imageUrl(path)} alt="" style={style} className="shrink-0 rounded-xl object-cover" />
  ) : (
    <span style={style} className="grid shrink-0 place-items-center rounded-xl bg-raised font-semibold text-accent">
      {name.trim().charAt(0).toUpperCase()}
    </span>
  );
}

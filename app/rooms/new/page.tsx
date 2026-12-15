import { redirect } from "next/navigation";
import { createRoom } from "@/app/actions";
import { ActionForm, Submit } from "@/components/ActionForm";
import { isConfigured } from "@/lib/env";
import { getUserId } from "@/lib/supabase/server";

export const metadata = { title: "New room" };

export default async function NewRoom() {
  if (!isConfigured) return null;
  if (!(await getUserId())) redirect("/login?next=/rooms/new");

  return (
    <div className="mx-auto max-w-md space-y-4">
      <h1 className="text-4xl leading-[1.08] font-light tracking-tight">New room</h1>
      <ActionForm action={createRoom} className="space-y-4">
        <label className="block"><span className="label">Name</span>
          <input name="name" required minLength={3} maxLength={50} className="input" /></label>
        <label className="block"><span className="label">Description</span>
          <textarea name="description" maxLength={500} rows={3} className="input" /></label>
        <label className="block"><span className="label">Image (optional, PNG/JPG/WebP, max 2 MB)</span>
          <input name="image" type="file" accept="image/png,image/jpeg,image/webp" className="input text-sm" /></label>
        <fieldset className="space-y-2">
          <legend className="label">Who can join?</legend>
          {[
            ["public", "Public", "Listed on Discover. Anyone can join."],
            ["private", "Private", "Hidden. Join by invite link only."],
          ].map(([value, title, hint]) => (
            <label key={value} className="card flex cursor-pointer items-center gap-3 has-checked:border-accent">
              <input type="radio" name="visibility" value={value} defaultChecked={value === "public"} className="size-5 accent-accent" />
              <span><span className="block font-medium">{title}</span><span className="text-sm text-muted">{hint}</span></span>
            </label>
          ))}
        </fieldset>
        <Submit>Create room</Submit>
      </ActionForm>
    </div>
  );
}

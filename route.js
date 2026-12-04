import { load, save, toPublic } from "@/lib/db";
export const dynamic = "force-dynamic";

export async function POST(req) {
  const { profileId, action } = await req.json().catch(() => ({}));
  if (action !== "like" && action !== "pass")
    return Response.json({ error: "action must be 'like' or 'pass'" }, { status: 400 });

  const db = load();
  const profile = db.profiles.find((p) => p.id === profileId);
  if (!profile) return Response.json({ error: "unknown profile" }, { status: 404 });

  // Idempotent: a profile can only be swiped once.
  if (db.swipes[profileId]) {
    const matched = db.matches.some((m) => m.profileId === profileId);
    return Response.json({ matched, alreadySwiped: true, profile: matched ? toPublic(profile) : null });
  }

  db.swipes[profileId] = action;
  // Match only when BOTH sides liked. Nothing is revealed otherwise.
  const matched = action === "like" && profile.likedMe === true;
  if (matched) db.matches.push({ profileId, at: new Date().toISOString() });
  save(db);

  return Response.json({ matched, profile: matched ? toPublic(profile) : null });
}

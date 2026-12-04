import fs from "fs";
import path from "path";
import { buildSeed } from "./seed";

const FILE = path.join(process.cwd(), "data", "db.json");

export function load() {
  if (!fs.existsSync(FILE)) {
    const seed = buildSeed();
    save(seed);
    return seed;
  }
  return JSON.parse(fs.readFileSync(FILE, "utf8"));
}

export function save(db) {
  fs.mkdirSync(path.dirname(FILE), { recursive: true });
  fs.writeFileSync(FILE + ".tmp", JSON.stringify(db, null, 2));
  fs.renameSync(FILE + ".tmp", FILE); // atomic write
}

// The `likedMe` flag is private: strip it from everything leaving the server.
export const toPublic = ({ likedMe, ...rest }) => rest;

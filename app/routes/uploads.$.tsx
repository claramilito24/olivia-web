import { createReadStream, existsSync, statSync } from "node:fs";
import path from "node:path";
import { Readable } from "node:stream";
import type { Route } from "./+types/uploads.$";
import { UPLOAD_DIR } from "~/lib/uploads.server";

const MIME: Record<string, string> = {
  ".jpg": "image/jpeg",
  ".jpeg": "image/jpeg",
  ".png": "image/png",
  ".webp": "image/webp",
  ".gif": "image/gif",
};

export async function loader({ params }: Route.LoaderArgs) {
  const relative = params["*"] || "";
  const safe = path.normalize(relative).replace(/^(\.\.[/\\])+/, "");
  if (!safe || safe.includes("..")) {
    throw new Response("No encontrado", { status: 404 });
  }

  const filePath = path.join(UPLOAD_DIR, safe);
  if (!filePath.startsWith(UPLOAD_DIR) || !existsSync(filePath)) {
    throw new Response("No encontrado", { status: 404 });
  }

  const ext = path.extname(filePath).toLowerCase();
  const type = MIME[ext] || "application/octet-stream";
  const { size } = statSync(filePath);
  const stream = Readable.toWeb(createReadStream(filePath));

  return new Response(stream as BodyInit, {
    headers: {
      "Content-Type": type,
      "Content-Length": String(size),
      "Cache-Control": "public, max-age=31536000, immutable",
    },
  });
}

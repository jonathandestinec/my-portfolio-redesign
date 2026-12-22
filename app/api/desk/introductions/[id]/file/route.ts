import { randomBytes } from "node:crypto";
import { fileResponse, json, notFound } from "@/lib/proposals/http";
import { FILE_KINDS, fileKey, type IntroFile } from "@/lib/proposals/introduction-types";
import { getIntroduction } from "@/lib/proposals/introductions";
import { currentOwner } from "@/lib/proposals/owner";
import { MAX_LOGO_BYTES, readFile, saveFile, sniffImage } from "@/lib/proposals/storage";

type Ctx = RouteContext<"/api/desk/introductions/[id]/file">;

const kindOf = (req: Request): IntroFile | null => {
  const k = new URL(req.url).searchParams.get("kind");
  return FILE_KINDS.find((x) => x === k) ?? null;
};

/** The introduction's logo, small logo or photo card, for the desk. `&download=1` saves it as a file. */
export async function GET(req: Request, ctx: Ctx) {
  if (!(await currentOwner())) return json({ error: "Not allowed" }, 403);
  const kind = kindOf(req);
  const row = await getIntroduction((await ctx.params).id);
  const key = kind && row ? row.content[fileKey(kind)] : null;
  const file = key ? await readFile(key) : null;
  if (!file) return notFound();
  const download = new URL(req.url).searchParams.has("download");
  const ext = key!.slice(key!.lastIndexOf(".") + 1);
  return fileResponse(file, download ? `attachment; filename="${row!.slug}-${kind}.${ext}"` : undefined);
}

/** Uploads one picture (PNG, JPEG or WebP, up to 2 MB). Returns its storage key; the editor saves it with the rest. */
export async function POST(req: Request, ctx: Ctx) {
  if (!(await currentOwner())) return json({ error: "Not allowed" }, 403);
  const kind = kindOf(req);
  if (!kind) return json({ error: "Unknown picture." }, 400);
  const { id } = await ctx.params;
  if (!(await getIntroduction(id))) return json({ error: "Not found" }, 404);
  const form = await req.formData().catch(() => null);
  const file = form?.get("file");
  if (!(file instanceof File)) return json({ error: "Choose an image." }, 400);
  if (file.size > MAX_LOGO_BYTES) return json({ error: "Pictures must be 2 MB or smaller." }, 400);
  const body = Buffer.from(await file.arrayBuffer());
  const type = sniffImage(body);
  if (!type) return json({ error: "Use a PNG, JPEG or WebP image." }, 400);
  const key = await saveFile(`introductions/${id}/${kind}-${randomBytes(6).toString("hex")}.${type.ext}`, body, type.type);
  return json({ key });
}

import crypto from "node:crypto";
import fs from "node:fs/promises";
import path from "node:path";
import { NextResponse, type NextRequest } from "next/server";
import { MediaCategory } from "@prisma/client";
import { prisma } from "@/lib/db";
import { requireAdminApiAuth } from "@/lib/auth";
import { writeAuditLog } from "@/lib/audit";
import { checkRateLimit, extractClientIp } from "@/lib/rate-limit";
import { mediaMetaSchema } from "@/lib/validation";

const MAX_UPLOAD_BYTES = 10 * 1024 * 1024; // 10 MB

const ALLOWED_MIME_EXT: Record<string, string> = {
  "image/png": ".png",
  "image/jpeg": ".jpg",
  "image/webp": ".webp",
  "image/avif": ".avif",
  "video/mp4": ".mp4",
  "video/webm": ".webm",
};

function hasValidMagicBytes(buf: Buffer, mime: string): boolean {
  if (buf.length < 12) return false;
  if (mime === "image/png") {
    return buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47;
  }
  if (mime === "image/jpeg") {
    return buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
  }
  if (mime === "image/webp") {
    return buf.subarray(0, 4).toString("ascii") === "RIFF" && buf.subarray(8, 12).toString("ascii") === "WEBP";
  }
  if (mime === "image/avif" || mime === "video/mp4") {
    return buf.subarray(4, 8).toString("ascii") === "ftyp";
  }
  if (mime === "video/webm") {
    return buf[0] === 0x1a && buf[1] === 0x45 && buf[2] === 0xdf && buf[3] === 0xa3;
  }
  return false;
}

export async function GET(req: NextRequest) {
  const auth = await requireAdminApiAuth(req);
  if (!auth.ok) return NextResponse.json({ ok: false, error: auth.error }, { status: auth.status });

  const assets = await prisma.mediaAsset.findMany({
    orderBy: [{ isSystem: "desc" }, { createdAt: "desc" }],
  });
  return NextResponse.json({ ok: true, data: assets });
}

export async function POST(req: NextRequest) {
  const auth = await requireAdminApiAuth(req);
  if (!auth.ok) return NextResponse.json({ ok: false, error: auth.error }, { status: auth.status });

  const ip = extractClientIp(req);
  const limit = checkRateLimit(`media-upload:${auth.ctx.userId}:${ip}`, 25, 10 * 60_000);
  if (!limit.allowed) {
    return NextResponse.json(
      { ok: false, error: "Upload rate limit reached. Please wait briefly." },
      { status: 429 },
    );
  }

  try {
    const formData = await req.formData();
    const file = formData.get("file");
    const title = String(formData.get("title") || "").trim();
    const altText = String(formData.get("altText") || "").trim();
    const categoryRaw = String(formData.get("category") || "OTHER").trim();

    if (!(file instanceof File)) {
      return NextResponse.json({ ok: false, error: "Please attach a media file." }, { status: 400 });
    }

    const ext = ALLOWED_MIME_EXT[file.type];
    if (!ext) {
      return NextResponse.json(
        {
          ok: false,
          error: "Unsupported file type. Allowed: PNG, JPEG, WebP, AVIF, MP4, WebM.",
        },
        { status: 400 },
      );
    }

    if (file.size <= 0 || file.size > MAX_UPLOAD_BYTES) {
      return NextResponse.json(
        { ok: false, error: "File must be between 1 byte and 10 MB." },
        { status: 400 },
      );
    }

    const parsedMeta = mediaMetaSchema.safeParse({
      title: title || file.name.replace(/\.[^.]+$/, ""),
      altText: altText || file.name.replace(/\.[^.]+$/, ""),
      category: Object.values(MediaCategory).includes(categoryRaw as MediaCategory)
        ? (categoryRaw as MediaCategory)
        : MediaCategory.OTHER,
    });
    if (!parsedMeta.success) {
      return NextResponse.json(
        { ok: false, error: parsedMeta.error.issues[0]?.message || "Invalid asset metadata." },
        { status: 400 },
      );
    }

    const bytes = Buffer.from(await file.arrayBuffer());
    if (!hasValidMagicBytes(bytes, file.type)) {
      return NextResponse.json(
        { ok: false, error: "File contents do not match declared media type." },
        { status: 400 },
      );
    }

    const safeBase = file.name
      .replace(/\.[^.]+$/, "")
      .toLowerCase()
      .replace(/[^a-z0-9-_]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 40) || "asset";

    const uniqueName = `${safeBase}-${crypto.randomBytes(6).toString("hex")}${ext}`;
    const uploadsDir = path.join(process.cwd(), "public", "uploads");
    await fs.mkdir(uploadsDir, { recursive: true });
    const targetPath = path.join(uploadsDir, uniqueName);
    await fs.writeFile(targetPath, bytes);

    const publicUrl = `/uploads/${uniqueName}`;
    const asset = await prisma.mediaAsset.create({
      data: {
        title: parsedMeta.data.title,
        fileName: uniqueName,
        url: publicUrl,
        mimeType: file.type,
        sizeBytes: file.size,
        altText: parsedMeta.data.altText,
        category: parsedMeta.data.category,
        isSystem: false,
        uploadedById: auth.ctx.userId,
      },
    });

    await writeAuditLog({
      adminUserId: auth.ctx.userId,
      actorEmail: auth.ctx.email,
      action: "MEDIA_UPLOADED",
      entityType: "MediaAsset",
      entityId: asset.id,
      summary: `Uploaded ${asset.fileName} (${asset.mimeType})`,
      ipAddress: ip,
    });

    return NextResponse.json({ ok: true, data: asset }, { status: 201 });
  } catch (err) {
    console.error("Media upload error:", err);
    return NextResponse.json({ ok: false, error: "Media upload failed." }, { status: 500 });
  }
}

export async function PATCH(req: NextRequest) {
  const auth = await requireAdminApiAuth(req);
  if (!auth.ok) return NextResponse.json({ ok: false, error: auth.error }, { status: auth.status });

  const body = await req.json();
  const parsed = mediaMetaSchema.safeParse(body);
  if (!parsed.success || !parsed.data.id) {
    return NextResponse.json(
      { ok: false, error: parsed.error?.issues[0]?.message || "Asset id and metadata required." },
      { status: 400 },
    );
  }

  const updated = await prisma.mediaAsset.update({
    where: { id: parsed.data.id },
    data: {
      title: parsed.data.title,
      altText: parsed.data.altText,
      category: parsed.data.category,
    },
  });

  await writeAuditLog({
    adminUserId: auth.ctx.userId,
    actorEmail: auth.ctx.email,
    action: "MEDIA_METADATA_UPDATED",
    entityType: "MediaAsset",
    entityId: updated.id,
    summary: `Updated media metadata for ${updated.title}`,
    ipAddress: extractClientIp(req),
  });

  return NextResponse.json({ ok: true, data: updated });
}

export async function DELETE(req: NextRequest) {
  const auth = await requireAdminApiAuth(req);
  if (!auth.ok) return NextResponse.json({ ok: false, error: auth.error }, { status: auth.status });

  const id = req.nextUrl.searchParams.get("id");
  if (!id) return NextResponse.json({ ok: false, error: "Asset id required." }, { status: 400 });

  const asset = await prisma.mediaAsset.findUnique({ where: { id } });
  if (!asset) return NextResponse.json({ ok: false, error: "Asset not found." }, { status: 404 });
  if (asset.isSystem) {
    return NextResponse.json(
      { ok: false, error: "Core system product screenshots cannot be deleted." },
      { status: 400 },
    );
  }

  if (asset.url.startsWith("/uploads/")) {
    const fileName = path.basename(asset.url);
    const fullPath = path.join(process.cwd(), "public", "uploads", fileName);
    await fs.unlink(fullPath).catch(() => {});
  }

  await prisma.mediaAsset.delete({ where: { id } });
  await writeAuditLog({
    adminUserId: auth.ctx.userId,
    actorEmail: auth.ctx.email,
    action: "MEDIA_DELETED",
    entityType: "MediaAsset",
    entityId: id,
    summary: `Deleted uploaded asset ${asset.fileName}`,
    ipAddress: extractClientIp(req),
  });

  return NextResponse.json({ ok: true });
}

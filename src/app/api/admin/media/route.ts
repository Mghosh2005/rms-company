import crypto from "node:crypto";
import { NextResponse, type NextRequest } from "next/server";
import { MediaCategory } from "@prisma/client";
import { prisma } from "@/lib/db";
import { requireAdminApiAuth } from "@/lib/auth";
import { writeAuditLog } from "@/lib/audit";
import { checkRateLimit, extractClientIp } from "@/lib/rate-limit";
import {
  ALLOWED_MEDIA_MIME_TYPES,
  deleteCloudinaryAsset,
  hasValidMediaMagicBytes,
  isCloudinaryConfigured,
  MAX_MEDIA_UPLOAD_BYTES,
  uploadMediaBufferToCloudinary,
} from "@/lib/cloudinary";
import { mediaMetaSchema, parseJsonBody } from "@/lib/validation";

export async function GET(req: NextRequest) {
  const auth = await requireAdminApiAuth(req);
  if (!auth.ok) return NextResponse.json({ ok: false, error: auth.error }, { status: auth.status });

  const assets = await prisma.mediaAsset.findMany({
    orderBy: [{ isSystem: "desc" }, { createdAt: "desc" }],
  });
  return NextResponse.json({
    ok: true,
    data: assets,
    cloudinaryConfigured: isCloudinaryConfigured(),
  });
}

export async function POST(req: NextRequest) {
  const auth = await requireAdminApiAuth(req);
  if (!auth.ok) return NextResponse.json({ ok: false, error: auth.error }, { status: auth.status });

  const ip = extractClientIp(req);
  const limit = await checkRateLimit(`media-upload:${auth.ctx.userId}:${ip}`, 25, 10 * 60_000);
  if (!limit.allowed) {
    return NextResponse.json(
      { ok: false, error: "Upload rate limit reached. Please wait briefly." },
      { status: 429, headers: { "Retry-After": String(limit.retryAfterSeconds) } },
    );
  }

  if (!isCloudinaryConfigured()) {
    return NextResponse.json(
      {
        ok: false,
        error:
          "Persistent media storage (Cloudinary) is not configured in environment variables yet.",
      },
      { status: 503 },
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

    const mimeSpec = ALLOWED_MEDIA_MIME_TYPES[file.type];
    if (!mimeSpec) {
      return NextResponse.json(
        {
          ok: false,
          error: "Unsupported file type. Allowed: PNG, JPEG, WebP, AVIF, MP4, WebM.",
        },
        { status: 400 },
      );
    }

    if (file.size <= 0 || file.size > MAX_MEDIA_UPLOAD_BYTES) {
      return NextResponse.json(
        { ok: false, error: "File must be between 1 byte and 4 MB for direct server upload." },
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
    if (!hasValidMediaMagicBytes(bytes, file.type)) {
      return NextResponse.json(
        { ok: false, error: "File contents do not match declared media type." },
        { status: 400 },
      );
    }

    const safeBase =
      file.name
        .replace(/\.[^.]+$/, "")
        .toLowerCase()
        .replace(/[^a-z0-9-_]+/g, "-")
        .replace(/^-+|-+$/g, "")
        .slice(0, 40) || "asset";

    const uniqueSlug = `${safeBase}-${crypto.randomBytes(6).toString("hex")}`;
    const uploaded = await uploadMediaBufferToCloudinary({
      buffer: bytes,
      publicId: uniqueSlug,
      resourceType: mimeSpec.resourceType,
    });

    const asset = await prisma.mediaAsset.create({
      data: {
        title: parsedMeta.data.title,
        fileName: `${uniqueSlug}${mimeSpec.ext}`,
        url: uploaded.url,
        mimeType: file.type,
        sizeBytes: uploaded.bytes,
        width: uploaded.width,
        height: uploaded.height,
        altText: parsedMeta.data.altText,
        category: parsedMeta.data.category,
        storageProvider: "CLOUDINARY",
        cloudinaryPublicId: uploaded.publicId,
        resourceType: uploaded.resourceType,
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
      summary: `Uploaded ${asset.fileName} (${asset.mimeType}) to Cloudinary`,
      ipAddress: ip,
    });

    return NextResponse.json({ ok: true, data: asset }, { status: 201 });
  } catch (err) {
    console.error("Cloudinary media upload error:", err);
    return NextResponse.json(
      { ok: false, error: "Media upload failed cleanly. Check storage credentials and try again." },
      { status: 500 },
    );
  }
}

export async function PATCH(req: NextRequest) {
  const auth = await requireAdminApiAuth(req);
  if (!auth.ok) return NextResponse.json({ ok: false, error: auth.error }, { status: auth.status });

  const bodyResult = await parseJsonBody(req);
  if (!bodyResult.ok) {
    return NextResponse.json({ ok: false, error: bodyResult.error }, { status: 400 });
  }

  const parsed = mediaMetaSchema.safeParse(bodyResult.data);
  if (!parsed.success || !parsed.data.id) {
    return NextResponse.json(
      { ok: false, error: parsed.error?.issues[0]?.message || "Asset id and metadata required." },
      { status: 400 },
    );
  }

  const existing = await prisma.mediaAsset.findUnique({ where: { id: parsed.data.id } });
  if (!existing) {
    return NextResponse.json({ ok: false, error: "Asset not found." }, { status: 404 });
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

  if (asset.storageProvider === "CLOUDINARY" && asset.cloudinaryPublicId) {
    if (!isCloudinaryConfigured()) {
      return NextResponse.json(
        {
          ok: false,
          error:
            "Cannot remove Cloudinary asset while Cloudinary credentials are unconfigured.",
        },
        { status: 503 },
      );
    }
    try {
      await deleteCloudinaryAsset(
        asset.cloudinaryPublicId,
        asset.resourceType === "video" ? "video" : "image",
      );
    } catch (err) {
      console.error("Cloudinary deletion failed:", err);
      return NextResponse.json(
        { ok: false, error: "Failed to delete remote asset from Cloudinary." },
        { status: 502 },
      );
    }
  }

  await prisma.mediaAsset.delete({ where: { id } });
  await writeAuditLog({
    adminUserId: auth.ctx.userId,
    actorEmail: auth.ctx.email,
    action: "MEDIA_DELETED",
    entityType: "MediaAsset",
    entityId: id,
    summary: `Deleted asset ${asset.fileName}`,
    ipAddress: extractClientIp(req),
  });

  return NextResponse.json({ ok: true });
}

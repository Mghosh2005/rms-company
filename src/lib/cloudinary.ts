import { v2 as cloudinary } from "cloudinary";

export const MAX_MEDIA_UPLOAD_BYTES = 4 * 1024 * 1024; // 4 MB safe ceiling for Vercel serverless function bodies

export const ALLOWED_MEDIA_MIME_TYPES: Record<
  string,
  { ext: string; resourceType: "image" | "video" }
> = {
  "image/png": { ext: ".png", resourceType: "image" },
  "image/jpeg": { ext: ".jpg", resourceType: "image" },
  "image/webp": { ext: ".webp", resourceType: "image" },
  "image/avif": { ext: ".avif", resourceType: "image" },
  "video/mp4": { ext: ".mp4", resourceType: "video" },
  "video/webm": { ext: ".webm", resourceType: "video" },
};

export function hasValidMediaMagicBytes(buf: Buffer, mime: string): boolean {
  if (buf.length < 12) return false;
  if (mime === "image/png") {
    return buf[0] === 0x89 && buf[1] === 0x50 && buf[2] === 0x4e && buf[3] === 0x47;
  }
  if (mime === "image/jpeg") {
    return buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
  }
  if (mime === "image/webp") {
    return (
      buf.subarray(0, 4).toString("ascii") === "RIFF" &&
      buf.subarray(8, 12).toString("ascii") === "WEBP"
    );
  }
  if (mime === "image/avif" || mime === "video/mp4") {
    return buf.subarray(4, 8).toString("ascii") === "ftyp";
  }
  if (mime === "video/webm") {
    return buf[0] === 0x1a && buf[1] === 0x45 && buf[2] === 0xdf && buf[3] === 0xa3;
  }
  return false;
}

export function getCloudinaryCredentials(): {
  cloudName?: string;
  apiKey?: string;
  apiSecret?: string;
} {
  let cloudName = process.env.CLOUDINARY_CLOUD_NAME?.trim();
  let apiKey = process.env.CLOUDINARY_API_KEY?.trim();
  let apiSecret = process.env.CLOUDINARY_API_SECRET?.trim();

  const cloudinaryUrl = process.env.CLOUDINARY_URL?.trim();
  if ((!cloudName || !apiKey || !apiSecret) && cloudinaryUrl) {
    try {
      const parsed = new URL(cloudinaryUrl);
      if (parsed.protocol === "cloudinary:") {
        cloudName = cloudName || parsed.hostname;
        apiKey = apiKey || decodeURIComponent(parsed.username);
        apiSecret = apiSecret || decodeURIComponent(parsed.password);
      }
    } catch {
      // Ignore malformed CLOUDINARY_URL
    }
  }

  return { cloudName, apiKey, apiSecret };
}

export function isCloudinaryConfigured(): boolean {
  const { cloudName, apiKey, apiSecret } = getCloudinaryCredentials();
  return Boolean(cloudName && apiKey && apiSecret);
}

function configureCloudinary() {
  const { cloudName, apiKey, apiSecret } = getCloudinaryCredentials();
  if (!cloudName || !apiKey || !apiSecret) {
    throw new Error(
      "Cloudinary storage is not configured. Set CLOUDINARY_CLOUD_NAME, CLOUDINARY_API_KEY, and CLOUDINARY_API_SECRET.",
    );
  }
  cloudinary.config({
    cloud_name: cloudName,
    api_key: apiKey,
    api_secret: apiSecret,
    secure: true,
  });
}

export interface CloudinaryUploadResult {
  url: string;
  publicId: string;
  resourceType: "image" | "video";
  width: number | null;
  height: number | null;
  bytes: number;
}

export async function uploadMediaBufferToCloudinary(input: {
  buffer: Buffer;
  publicId: string;
  resourceType: "image" | "video";
}): Promise<CloudinaryUploadResult> {
  configureCloudinary();

  return new Promise((resolve, reject) => {
    const stream = cloudinary.uploader.upload_stream(
      {
        folder: "rms-company/media",
        public_id: input.publicId,
        resource_type: input.resourceType,
        overwrite: false,
        unique_filename: true,
      },
      (error, result) => {
        if (error || !result?.secure_url || !result.public_id) {
          reject(
            new Error(error?.message || "Cloudinary did not return a secure media URL."),
          );
          return;
        }
        resolve({
          url: result.secure_url,
          publicId: result.public_id,
          resourceType: result.resource_type === "video" ? "video" : "image",
          width: typeof result.width === "number" ? result.width : null,
          height: typeof result.height === "number" ? result.height : null,
          bytes: typeof result.bytes === "number" ? result.bytes : input.buffer.length,
        });
      },
    );

    stream.end(input.buffer);
  });
}

export async function deleteCloudinaryAsset(
  publicId: string,
  resourceType: "image" | "video" = "image",
): Promise<void> {
  configureCloudinary();
  const res = await cloudinary.uploader.destroy(publicId, {
    resource_type: resourceType,
    invalidate: true,
  });
  if (res?.result !== "ok" && res?.result !== "not found") {
    throw new Error(`Unexpected Cloudinary delete status: ${String(res?.result || "unknown")}`);
  }
}

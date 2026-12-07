"use client";

import React, { useState } from "react";
import { Copy, Trash2, Upload } from "lucide-react";
import { MediaCategory } from "@prisma/client";

export interface MediaAssetDTO {
  id: string;
  title: string;
  fileName: string;
  url: string;
  mimeType: string;
  sizeBytes: number;
  altText: string;
  category: MediaCategory;
  isSystem: boolean;
}

export function MediaManager({ initialAssets }: { initialAssets: MediaAssetDTO[] }) {
  const [assets, setAssets] = useState(initialAssets);
  const [file, setFile] = useState<File | null>(null);
  const [title, setTitle] = useState("");
  const [altText, setAltText] = useState("");
  const [category, setCategory] = useState<MediaCategory>(MediaCategory.SCREENSHOT);
  const [uploading, setUploading] = useState(false);
  const [msg, setMsg] = useState<string | null>(null);

  async function handleUpload(e: React.FormEvent) {
    e.preventDefault();
    if (!file) return;
    setUploading(true);
    setMsg(null);
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("title", title || file.name);
      fd.append("altText", altText || title || file.name);
      fd.append("category", category);

      const res = await fetch("/api/admin/media", { method: "POST", body: fd });
      const json = (await res.json()) as {
        ok: boolean;
        error?: string;
        data?: MediaAssetDTO;
      };
      if (!res.ok || !json.ok || !json.data) {
        setMsg(json.error ?? "Upload failed.");
        return;
      }
      setAssets((prev) => [json.data!, ...prev]);
      setFile(null);
      setTitle("");
      setAltText("");
      setMsg(`Uploaded ${json.data.fileName}.`);
    } finally {
      setUploading(false);
    }
  }

  async function removeAsset(id: string) {
    const res = await fetch(`/api/admin/media?id=${encodeURIComponent(id)}`, {
      method: "DELETE",
    });
    const json = (await res.json()) as { ok: boolean; error?: string };
    if (!res.ok || !json.ok) {
      setMsg(json.error ?? "Could not delete asset.");
      return;
    }
    setAssets((prev) => prev.filter((a) => a.id !== id));
    setMsg("Asset deleted.");
  }

  return (
    <div className="space-y-6">
      <div className="border-b border-[#EAE5DC]/10 pb-6">
        <p className="font-mono text-[11px] uppercase tracking-[0.22em] text-[#83B8B0]">
          Assets &amp; Product Media
        </p>
        <h1 className="mt-2 font-serif text-3xl text-[#EAE5DC] sm:text-4xl">
          Media Library
        </h1>
        <p className="mt-2 text-xs text-[#A8B8C8]">
          Upload verified product screenshots, editorial images, or MP4/WebM recordings (max 10 MB, MIME &amp; magic-byte validated).
        </p>
      </div>

      {msg && (
        <div className="rounded-xl border border-[#83B8B0]/35 bg-[#83B8B0]/10 px-4 py-2.5 text-xs text-[#EAE5DC]">
          {msg}
        </div>
      )}

      <form
        onSubmit={handleUpload}
        className="grid grid-cols-1 gap-4 rounded-2xl border border-[#EAE5DC]/12 bg-[#090D12] p-6 sm:grid-cols-2 lg:grid-cols-5"
      >
        <input
          type="file"
          required
          accept="image/png,image/jpeg,image/webp,image/avif,video/mp4,video/webm"
          onChange={(e) => setFile(e.target.files?.[0] ?? null)}
          className="text-xs text-[#A8B8C8] file:mr-3 file:rounded-full file:border-0 file:bg-[#202B37] file:px-3 file:py-1.5 file:text-xs file:text-[#EAE5DC]"
        />
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Asset Title"
          className="h-10 rounded-xl border border-[#EAE5DC]/15 bg-[#151D27] px-3 text-xs text-[#EAE5DC]"
        />
        <input
          type="text"
          value={altText}
          onChange={(e) => setAltText(e.target.value)}
          placeholder="Descriptive Alt Text"
          className="h-10 rounded-xl border border-[#EAE5DC]/15 bg-[#151D27] px-3 text-xs text-[#EAE5DC]"
        />
        <select
          value={category}
          onChange={(e) => setCategory(e.target.value as MediaCategory)}
          className="h-10 rounded-xl border border-[#EAE5DC]/15 bg-[#151D27] px-3 text-xs text-[#EAE5DC]"
        >
          {Object.values(MediaCategory).map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>
        <button
          type="submit"
          disabled={uploading || !file}
          className="inline-flex h-10 items-center justify-center gap-2 rounded-xl bg-[#EAE5DC] px-4 text-xs font-semibold text-[#090D12] disabled:opacity-50 cursor-pointer"
        >
          <Upload className="h-3.5 w-3.5" />
          {uploading ? "Uploading..." : "Upload"}
        </button>
      </form>

      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {assets.map((asset) => {
          const isVideo = asset.mimeType.startsWith("video/");
          return (
            <div
              key={asset.id}
              className="flex flex-col justify-between overflow-hidden rounded-2xl border border-[#EAE5DC]/12 bg-[#090D12]"
            >
              <div className="relative aspect-video bg-[#151D27]">
                {isVideo ? (
                  <video
                    src={asset.url}
                    controls
                    className="h-full w-full object-cover"
                  />
                ) : (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={asset.url}
                    alt={asset.altText}
                    className="h-full w-full object-cover object-top"
                  />
                )}
              </div>
              <div className="p-4 space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[10px] uppercase text-[#83B8B0]">
                    {asset.category} {asset.isSystem ? "· Core Asset" : ""}
                  </span>
                  <div className="flex gap-1.5">
                    <button
                      type="button"
                      onClick={() => {
                        navigator.clipboard?.writeText(asset.url);
                        setMsg(`Copied ${asset.url}`);
                      }}
                      title="Copy asset path"
                      className="rounded-lg border border-[#EAE5DC]/15 p-1.5 text-[#A8B8C8] hover:text-[#EAE5DC] cursor-pointer"
                    >
                      <Copy className="h-3 w-3" />
                    </button>
                    {!asset.isSystem && (
                      <button
                        type="button"
                        onClick={() => removeAsset(asset.id)}
                        title="Delete uploaded asset"
                        className="rounded-lg border border-rose-400/25 p-1.5 text-rose-300 hover:bg-rose-950/40 cursor-pointer"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    )}
                  </div>
                </div>
                <p className="text-sm font-semibold text-[#EAE5DC]">{asset.title}</p>
                <p className="truncate font-mono text-[10px] text-[#A8B8C8]">{asset.url}</p>
                <p className="text-xs text-[#A8B8C8]/80">{asset.altText}</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

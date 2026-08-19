"use client";

import { useRef, useState } from "react";
import { X, Upload as UploadIcon, Trash2 } from "lucide-react";
import { toast } from "sonner";

interface Props {
  slug: string;
  open: boolean;
  onClose: () => void;
  allowPhotos: boolean;
  allowVideos: boolean;
  allowUploaderName: boolean;
  thankYouMessage: string;
}

interface PendingFile {
  file: File;
  previewUrl: string;
}

type Status = "idle" | "uploading" | "done";

export function UploadModal({
  slug,
  open,
  onClose,
  allowPhotos,
  allowVideos,
  allowUploaderName,
  thankYouMessage,
}: Props) {
  const [files, setFiles] = useState<PendingFile[]>([]);
  const [name, setName] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [progress, setProgress] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);

  if (!open) return null;

  const accept = [allowPhotos && "image/*", allowVideos && "video/*"].filter(Boolean).join(",");

  function addFiles(list: FileList | null) {
    if (!list) return;
    const next = Array.from(list).map((file) => ({ file, previewUrl: URL.createObjectURL(file) }));
    setFiles((prev) => [...prev, ...next]);
  }

  function removeFile(idx: number) {
    setFiles((prev) => prev.filter((_, i) => i !== idx));
  }

  async function handleUpload() {
    if (files.length === 0) return;
    setStatus("uploading");
    setProgress(0);

    const formData = new FormData();
    files.forEach(({ file }) => formData.append("files", file));
    if (name.trim()) formData.append("uploaderName", name.trim());

    try {
      await new Promise<void>((resolve, reject) => {
        const xhr = new XMLHttpRequest();
        xhr.open("POST", `/api/events/${slug}/media`);
        xhr.upload.onprogress = (e) => {
          if (e.lengthComputable) setProgress(Math.round((e.loaded / e.total) * 100));
        };
        xhr.onload = () => (xhr.status >= 200 && xhr.status < 300 ? resolve() : reject(new Error(xhr.responseText)));
        xhr.onerror = () => reject(new Error("Network error"));
        xhr.send(formData);
      });
      setStatus("done");
    } catch (err) {
      toast.error("Some files failed to upload. Please try again.");
      setStatus("idle");
    }
  }

  function reset() {
    setFiles([]);
    setName("");
    setStatus("idle");
    setProgress(0);
    onClose();
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 sm:items-center">
      <div className="flex max-h-[88vh] w-full flex-col overflow-hidden rounded-t-2xl bg-surface sm:max-w-lg sm:rounded-theme">
        <div className="flex items-center justify-between border-b border-border p-4">
          <h3 className="font-display text-lg text-ink">
            {status === "done" ? "Thank you!" : "Share Your Moments"}
          </h3>
          <button onClick={reset} className="rounded-full p-1 text-inkMuted hover:bg-surfaceMuted">
            <X className="h-5 w-5" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4">
          {status === "done" ? (
            <p className="py-8 text-center text-ink">{thankYouMessage}</p>
          ) : (
            <>
              <div
                onDragOver={(e) => e.preventDefault()}
                onDrop={(e) => {
                  e.preventDefault();
                  addFiles(e.dataTransfer.files);
                }}
                onClick={() => inputRef.current?.click()}
                className="flex cursor-pointer flex-col items-center justify-center gap-2 rounded-theme border-2 border-dashed border-border bg-surfaceMuted py-8 text-center"
              >
                <UploadIcon className="h-7 w-7 text-inkMuted" />
                <p className="text-sm text-inkMuted">
                  Tap to choose from your gallery
                  <br />
                  <span className="text-xs">or drag files here</span>
                </p>
                <input
                  ref={inputRef}
                  type="file"
                  accept={accept}
                  multiple
                  className="hidden"
                  onChange={(e) => addFiles(e.target.files)}
                />
              </div>

              {files.length > 0 && (
                <div className="mt-4 grid grid-cols-4 gap-2">
                  {files.map((f, i) => (
                    <div key={i} className="group relative aspect-square overflow-hidden rounded-theme bg-surfaceMuted">
                      {f.file.type.startsWith("video") ? (
                        <video src={f.previewUrl} className="h-full w-full object-cover" />
                      ) : (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img src={f.previewUrl} alt="" className="h-full w-full object-cover" />
                      )}
                      <button
                        onClick={() => removeFile(i)}
                        className="absolute right-1 top-1 rounded-full bg-black/60 p-1 text-white"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </div>
                  ))}
                </div>
              )}

              {allowUploaderName && (
                <input
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Your name (optional)"
                  className="mt-4 w-full rounded-theme border border-border bg-surface px-3 py-2 text-sm text-ink outline-none focus:border-accent"
                />
              )}

              {status === "uploading" && (
                <div className="mt-4 h-2 w-full overflow-hidden rounded-full bg-surfaceMuted">
                  <div className="h-full bg-accent transition-all" style={{ width: `${progress}%` }} />
                </div>
              )}
            </>
          )}
        </div>

        {status !== "done" && (
          <div className="border-t border-border p-4">
            <button
              onClick={handleUpload}
              disabled={files.length === 0 || status === "uploading"}
              className="w-full rounded-theme bg-accent py-3 text-sm font-medium text-accentContrast disabled:opacity-40"
            >
              {status === "uploading" ? `Uploading… ${progress}%` : `Upload ${files.length || ""} ${files.length === 1 ? "Photo" : "Photos"}`.trim()}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

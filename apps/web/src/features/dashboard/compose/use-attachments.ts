import { MAX_ATTACHMENT_BYTES, type Attachment } from "@reachbox/shared";
import { formatBytes } from "@/lib";
import { useEffect, useRef, useState } from "react";

export interface PickedFile {
  id: string;
  file: File;
  /** Object URL for image thumbnails; revoked on remove/unmount. */
  previewUrl?: string;
}

export const toAttachment = ({ file }: PickedFile): Attachment => ({
  name: file.name,
  size: file.size,
  contentType: file.type || "application/octet-stream",
});

/** Files picked in the browser, with thumbnails and the 10 MB per-file check. */
export function useAttachments() {
  const [files, setFiles] = useState<PickedFile[]>([]);
  const [error, setError] = useState<string>();

  const filesRef = useRef(files);
  useEffect(() => {
    filesRef.current = files;
  }, [files]);
  useEffect(
    () => () => filesRef.current.forEach((f) => f.previewUrl && URL.revokeObjectURL(f.previewUrl)),
    [],
  );

  function add(picked: FileList | null) {
    if (!picked?.length) return;
    const all = [...picked];
    const tooBig = all.filter((f) => f.size > MAX_ATTACHMENT_BYTES);
    const next = all
      .filter((f) => f.size <= MAX_ATTACHMENT_BYTES)
      .map((file) => ({
        id: crypto.randomUUID(),
        file,
        previewUrl: file.type.startsWith("image/") ? URL.createObjectURL(file) : undefined,
      }));
    setFiles((current) => [...current, ...next]);
    setError(
      tooBig.length
        ? `${tooBig.map((f) => f.name).join(", ")} ${tooBig.length === 1 ? "is" : "are"} over ${formatBytes(MAX_ATTACHMENT_BYTES)}`
        : undefined,
    );
  }

  function remove(id: string) {
    setFiles((current) => {
      const gone = current.find((f) => f.id === id);
      if (gone?.previewUrl) URL.revokeObjectURL(gone.previewUrl);
      return current.filter((f) => f.id !== id);
    });
    setError(undefined);
  }

  return { files, add, remove, error };
}

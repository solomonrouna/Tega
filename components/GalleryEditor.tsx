"use client";

import { useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { DragDropProvider } from "@dnd-kit/react";
import { useSortable } from "@dnd-kit/react/sortable";
import { move } from "@dnd-kit/helpers";
import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";

const card: React.CSSProperties = {
  background: "#fff",
  borderRadius: 20,
  padding: 24,
  boxShadow: "0 10px 30px rgba(60, 40, 30, 0.08)",
  marginBottom: 24,
};

const roundButton: React.CSSProperties = {
  position: "absolute",
  border: "none",
  borderRadius: 999,
  width: 28,
  height: 28,
  background: "rgba(42,34,32,0.8)",
  color: "#fff",
  cursor: "pointer",
};

// One photo tile that can be dragged.
function SortablePhoto({
  id,
  index,
  url,
  onDelete,
}: {
  id: string;
  index: number;
  url: string | null;
  onDelete: () => void;
}) {
  const { ref, handleRef, isDragging } = useSortable({ id, index });

  return (
    <div ref={ref} style={{ opacity: isDragging ? 0.5 : 1 }}>
      <div style={{ position: "relative" }}>
        {url && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={url}
            alt=""
            style={{
              width: "100%",
              aspectRatio: "1 / 1",
              objectFit: "cover",
              borderRadius: 12,
              display: "block",
            }}
          />
        )}

        <button
          onClick={onDelete}
          style={{ ...roundButton, top: 6, right: 6 }}
          aria-label="Delete photo"
        >
          ×
        </button>

        <button
          ref={handleRef}
          style={{
            ...roundButton,
            bottom: 6,
            left: 6,
            cursor: "grab",
            touchAction: "none",
          }}
          aria-label="Drag to reorder"
        >
          ⠿
        </button>
      </div>
    </div>
  );
}

export default function GalleryEditor() {
  const items = useQuery(api.gallery.list);
  const generateUploadUrl = useMutation(api.profile.generateUploadUrl);
  const add = useMutation(api.gallery.add);
  const remove = useMutation(api.gallery.remove);
  const reorder = useMutation(api.gallery.reorder);
  const [message, setMessage] = useState("");
  // Shows the new order instantly while it is being saved.
  const [localIds, setLocalIds] = useState<string[] | null>(null);

  const byId = new Map((items ?? []).map((g) => [g._id as string, g] as const));
  const shown =
    items && localIds
      ? localIds
          .map((id) => byId.get(id))
          .filter((g): g is NonNullable<typeof g> => !!g)
      : items;

  async function onPick(files: FileList | null) {
    if (!files || files.length === 0) return;
    let count = 0;
    try {
      for (const file of Array.from(files)) {
        setMessage(`Uploading ${count + 1} of ${files.length}...`);
        const url = await generateUploadUrl();
        const res = await fetch(url, {
          method: "POST",
          headers: { "Content-Type": file.type },
          body: file,
        });
        const { storageId } = await res.json();
        await add({ image: storageId });
        count++;
      }
      setMessage(`Added ${count} photo${count === 1 ? "" : "s"} ✓`);
    } catch {
      setMessage("Upload failed. Are you signed in as the owner?");
    }
  }

  return (
    <div style={card}>
      <h2 style={{ fontFamily: "var(--font-display)", marginBottom: 6 }}>
        Gallery
      </h2>
      <p style={{ color: "#8a7468", marginBottom: 16 }}>
        Photos of your work. You can pick several at once. Hold the ⠿ button
        on a photo and drag it to change its order on your website.
      </p>

      <input
        type="file"
        accept="image/*"
        multiple
        onChange={(e) => {
          onPick(e.target.files);
          e.target.value = "";
        }}
        style={{ marginBottom: 8 }}
      />
      <p style={{ color: "#8a7468", marginBottom: 16 }}>{message}</p>

      {shown === undefined && <p>Loading...</p>}
      {shown?.length === 0 && <p style={{ color: "#8a7468" }}>No photos yet.</p>}

      <DragDropProvider
        onDragEnd={(event) => {
          if (event.canceled || !shown) return;
          const ids = move(
            shown.map((g) => g._id as string),
            event
          );
          setLocalIds(ids);
          reorder({ ids: ids as Id<"gallery">[] })
            .then(() => setLocalIds(null))
            .catch(() => {
              setLocalIds(null);
              setMessage("Could not save the order. Are you signed in as the owner?");
            });
        }}
      >
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fill, minmax(110px, 1fr))",
            gap: 10,
          }}
        >
          {shown?.map((g, i) => (
            <SortablePhoto
              key={g._id}
              id={g._id}
              index={i}
              url={g.url}
              onDelete={() => {
                if (confirm("Delete this photo?")) remove({ id: g._id });
              }}
            />
          ))}
        </div>
      </DragDropProvider>
    </div>
  );
}
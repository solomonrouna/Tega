"use client";

import { useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";

const card: React.CSSProperties = {
  background: "#fff",
  borderRadius: 20,
  padding: 24,
  boxShadow: "0 10px 30px rgba(60, 40, 30, 0.08)",
  marginBottom: 24,
};

export default function GalleryEditor() {
  const items = useQuery(api.gallery.list);
  const generateUploadUrl = useMutation(api.profile.generateUploadUrl);
  const add = useMutation(api.gallery.add);
  const remove = useMutation(api.gallery.remove);
  const [message, setMessage] = useState("");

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
        Photos of your work. You can pick several at once.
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

      {items === undefined && <p>Loading...</p>}
      {items?.length === 0 && <p style={{ color: "#8a7468" }}>No photos yet.</p>}

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(110px, 1fr))",
          gap: 10,
        }}
      >
        {items?.map((g) => (
          <div key={g._id} style={{ position: "relative" }}>
            {g.url && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={g.url}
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
              onClick={() => {
                if (confirm("Delete this photo?")) remove({ id: g._id });
              }}
              style={{
                position: "absolute",
                top: 6,
                right: 6,
                border: "none",
                borderRadius: 999,
                width: 26,
                height: 26,
                background: "rgba(42,34,32,0.8)",
                color: "#fff",
                cursor: "pointer",
              }}
              aria-label="Delete photo"
            >
              ×
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
"use client";

import { useState } from "react";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";

export default function HomeGallery() {
  const items = useQuery(api.gallery.list);
  const [open, setOpen] = useState<string | null>(null);

  if (items === undefined) {
    return <div className="gallery-placeholder">Loading...</div>;
  }

  if (items.length === 0) {
    return (
      <div className="gallery-placeholder">
        Tega&apos;s nail gallery will appear here soon.
      </div>
    );
  }

  return (
    <>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(180px, 1fr))",
          gap: 12,
          maxWidth: 1000,
          margin: "0 auto",
        }}
      >
        {items.map(
          (g) =>
            g.url && (
              <button
                key={g._id}
                onClick={() => setOpen(g.url)}
                style={{
                  padding: 0,
                  border: "none",
                  background: "none",
                  cursor: "pointer",
                  borderRadius: 16,
                  overflow: "hidden",
                  aspectRatio: "1 / 1",
                }}
                aria-label="View photo"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={g.url}
                  alt="Nails by Tega"
                  loading="lazy"
                  style={{
                    width: "100%",
                    height: "100%",
                    objectFit: "cover",
                    display: "block",
                  }}
                />
              </button>
            )
        )}
      </div>

      {open && (
        <div
          onClick={() => setOpen(null)}
          style={{
            position: "fixed",
            inset: 0,
            background: "rgba(20,14,12,0.88)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: 20,
            zIndex: 100,
            cursor: "pointer",
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={open}
            alt="Nails by Tega"
            style={{
              maxWidth: "100%",
              maxHeight: "100%",
              borderRadius: 16,
              objectFit: "contain",
            }}
          />
        </div>
      )}
    </>
  );
}
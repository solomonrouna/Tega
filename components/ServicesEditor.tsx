"use client";

import { useState } from "react";
import { useMutation, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";

const card: React.CSSProperties = {
  background: "#fff",
  borderRadius: 20,
  padding: 24,
  boxShadow: "0 10px 30px rgba(60, 40, 30, 0.08)",
  marginBottom: 24,
};

const input: React.CSSProperties = {
  padding: "10px 12px",
  borderRadius: 12,
  border: "1px solid #e6d8d0",
  font: "inherit",
  background: "#fffdfb",
  minWidth: 0,
};

const row: React.CSSProperties = {
  display: "flex",
  flexWrap: "wrap",
  gap: 8,
  alignItems: "center",
};

// Uploads a file to Convex storage and returns its id.
function useUploader() {
  const generateUploadUrl = useMutation(api.profile.generateUploadUrl);
  return async (file: File): Promise<Id<"_storage">> => {
    const url = await generateUploadUrl();
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": file.type },
      body: file,
    });
    const { storageId } = await res.json();
    return storageId;
  };
}

function Thumb({ src }: { src: string | null }) {
  if (!src) {
    return (
      <div
        style={{
          width: 56,
          height: 56,
          borderRadius: 12,
          background: "#f0e4dd",
          flexShrink: 0,
        }}
      />
    );
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt=""
      style={{ width: 56, height: 56, borderRadius: 12, objectFit: "cover", flexShrink: 0 }}
    />
  );
}

function ServiceRow({
  id,
  initial,
}: {
  id: Id<"services">;
  initial: {
    name: string;
    price: number;
    minutes: number;
    image?: Id<"_storage">;
    imageUrl: string | null;
  };
}) {
  const update = useMutation(api.services.update);
  const remove = useMutation(api.services.remove);
  const upload = useUploader();
  const [name, setName] = useState(initial.name);
  const [price, setPrice] = useState(String(initial.price));
  const [hours, setHours] = useState(String(initial.minutes / 60));
  const [image, setImage] = useState<Id<"_storage"> | undefined>(initial.image);
  const [preview, setPreview] = useState<string | null>(initial.imageUrl);
  const [note, setNote] = useState("");

  async function onPick(file: File | undefined) {
    if (!file) return;
    setNote("Uploading...");
    try {
      setImage(await upload(file));
      setPreview(URL.createObjectURL(file));
      setNote("Photo ready. Press Save.");
    } catch {
      setNote("Upload failed");
    }
  }

  return (
    <div style={{ ...row, marginBottom: 14 }}>
      <Thumb src={preview} />
      <input style={{ ...input, flex: "2 1 130px" }} value={name} onChange={(e) => setName(e.target.value)} />
      <input style={{ ...input, flex: "1 1 80px" }} type="number" value={price} onChange={(e) => setPrice(e.target.value)} />
      <input style={{ ...input, flex: "1 1 70px" }} type="number" step="0.5" value={hours} onChange={(e) => setHours(e.target.value)} />
      <label style={{ ...input, cursor: "pointer" }}>
        Photo
        <input type="file" accept="image/*" hidden onChange={(e) => onPick(e.target.files?.[0])} />
      </label>
      <button
        className="primary-button"
        onClick={async () => {
          try {
            await update({
              id,
              name,
              price: Number(price),
              minutes: Math.round(Number(hours) * 60),
              image,
            });
            setNote("Saved ✓");
          } catch {
            setNote("Could not save");
          }
        }}
      >
        Save
      </button>
      <button
        onClick={async () => {
          if (confirm("Delete this service?")) await remove({ id });
        }}
        style={{ ...input, cursor: "pointer" }}
      >
        Delete
      </button>
      <span style={{ color: "#8a7468" }}>{note}</span>
    </div>
  );
}

export default function ServicesEditor() {
  const services = useQuery(api.services.list);
  const add = useMutation(api.services.add);
  const upload = useUploader();
  const [name, setName] = useState("");
  const [price, setPrice] = useState("");
  const [hours, setHours] = useState("");
  const [image, setImage] = useState<Id<"_storage"> | undefined>();
  const [preview, setPreview] = useState<string | null>(null);
  const [message, setMessage] = useState("");

  async function onPick(file: File | undefined) {
    if (!file) return;
    setMessage("Uploading...");
    try {
      setImage(await upload(file));
      setPreview(URL.createObjectURL(file));
      setMessage("Photo ready.");
    } catch {
      setMessage("Upload failed");
    }
  }

  async function onAdd() {
    if (!name || !price || !hours) {
      setMessage("Fill in name, price and hours.");
      return;
    }
    try {
      await add({
        name,
        price: Number(price),
        minutes: Math.round(Number(hours) * 60),
        image,
      });
      setName("");
      setPrice("");
      setHours("");
      setImage(undefined);
      setPreview(null);
      setMessage("Added ✓");
    } catch {
      setMessage("Could not add. Are you signed in as the owner?");
    }
  }

  return (
    <div style={card}>
      <h2 style={{ fontFamily: "var(--font-display)", marginBottom: 6 }}>
        Services &amp; prices
      </h2>
      <p style={{ color: "#8a7468", marginBottom: 16 }}>
        Name, price (₦) and how many hours it takes (for example 2.5). Add a
        photo of your work for each one.
      </p>

      {services === undefined && <p>Loading...</p>}
      {services?.length === 0 && (
        <p style={{ color: "#8a7468", marginBottom: 16 }}>
          No services yet. Add your first one below.
        </p>
      )}
      {services?.map((s) => (
        <ServiceRow
          key={s._id}
          id={s._id}
          initial={{
            name: s.name,
            price: s.price,
            minutes: s.minutes,
            image: s.image,
            imageUrl: s.imageUrl,
          }}
        />
      ))}

      <h3 style={{ margin: "20px 0 10px" }}>Add a service</h3>
      <div style={row}>
        <Thumb src={preview} />
        <input style={{ ...input, flex: "2 1 130px" }} placeholder="Name" value={name} onChange={(e) => setName(e.target.value)} />
        <input style={{ ...input, flex: "1 1 80px" }} type="number" placeholder="Price" value={price} onChange={(e) => setPrice(e.target.value)} />
        <input style={{ ...input, flex: "1 1 70px" }} type="number" step="0.5" placeholder="Hours" value={hours} onChange={(e) => setHours(e.target.value)} />
        <label style={{ ...input, cursor: "pointer" }}>
          Photo
          <input type="file" accept="image/*" hidden onChange={(e) => onPick(e.target.files?.[0])} />
        </label>
        <button className="primary-button" onClick={onAdd}>Add</button>
        <span style={{ color: "#8a7468" }}>{message}</span>
      </div>
    </div>
  );
}
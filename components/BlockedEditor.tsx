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

const input: React.CSSProperties = {
  padding: "10px 12px",
  borderRadius: 12,
  border: "1px solid #e6d8d0",
  font: "inherit",
  background: "#fffdfb",
};

// "14:30" -> "2:30 PM"
function pretty(t: string) {
  const [h, m] = t.split(":").map(Number);
  const suffix = h >= 12 ? "PM" : "AM";
  return `${h % 12 || 12}:${String(m).padStart(2, "0")} ${suffix}`;
}

// "2026-12-15" -> "Tue, 15 Dec 2026"
function prettyDate(d: string) {
  return new Date(`${d}T00:00:00`).toLocaleDateString("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
  });
}

export default function BlockedEditor() {
  const blocked = useQuery(api.blocked.list);
  const add = useMutation(api.blocked.add);
  const remove = useMutation(api.blocked.remove);

  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [message, setMessage] = useState("");

  async function onAdd() {
    if (!date) {
      setMessage("Pick a day first.");
      return;
    }
    try {
      await add({ date, time: time || undefined });
      setDate("");
      setTime("");
      setMessage("Blocked ✓");
    } catch {
      setMessage("Could not block. Are you signed in as the owner?");
    }
  }

  return (
    <div style={card}>
      <h2 style={{ fontFamily: "var(--font-display)", marginBottom: 6 }}>
        Days off &amp; blocked times
      </h2>
      <p style={{ color: "#8a7468", marginBottom: 16 }}>
        Pick a day to block it completely. Add a time too to block just that
        slot (30 minutes from that time).
      </p>

      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", alignItems: "center", marginBottom: 16 }}>
        <input style={input} type="date" value={date} onChange={(e) => setDate(e.target.value)} />
        <input style={input} type="time" value={time} onChange={(e) => setTime(e.target.value)} />
        <button className="primary-button" onClick={onAdd}>Block</button>
        <span style={{ color: "#8a7468" }}>{message}</span>
      </div>

      {blocked === undefined && <p>Loading...</p>}
      {blocked === null && <p style={{ color: "#8a7468" }}>Only the owner can see this.</p>}
      {blocked && blocked.length === 0 && (
        <p style={{ color: "#8a7468" }}>Nothing blocked.</p>
      )}

      {blocked?.map((b) => (
        <div
          key={b._id}
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            padding: "10px 0",
            borderTop: "1px solid #eee2db",
          }}
        >
          <span>
            {prettyDate(b.date)} ·{" "}
            <span style={{ color: "#8a7468" }}>
              {b.time ? `at ${pretty(b.time)}` : "whole day"}
            </span>
          </span>
          <button
            style={{ ...input, cursor: "pointer" }}
            onClick={() => remove({ id: b._id })}
          >
            Unblock
          </button>
        </div>
      ))}
    </div>
  );
}
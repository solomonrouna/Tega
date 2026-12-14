"use client";

import { useEffect, useState } from "react";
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

// 0 = Sunday ... 6 = Saturday (the same numbers the backend uses)
const days = [
  { n: 1, label: "Mon" },
  { n: 2, label: "Tue" },
  { n: 3, label: "Wed" },
  { n: 4, label: "Thu" },
  { n: 5, label: "Fri" },
  { n: 6, label: "Sat" },
  { n: 0, label: "Sun" },
];

export default function HoursEditor() {
  const hours = useQuery(api.hours.get);
  const save = useMutation(api.hours.save);

  const [loaded, setLoaded] = useState(false);
  const [open, setOpen] = useState("09:00");
  const [close, setClose] = useState("18:00");
  const [closedDays, setClosedDays] = useState<number[]>([]);
  const [message, setMessage] = useState("");

  // Fill the form once, when her saved hours arrive.
  useEffect(() => {
    if (hours === undefined || loaded) return;
    setOpen(hours.open);
    setClose(hours.close);
    setClosedDays(hours.closedDays);
    setLoaded(true);
  }, [hours, loaded]);

  function toggleDay(n: number) {
    setClosedDays((cur) =>
      cur.includes(n) ? cur.filter((d) => d !== n) : [...cur, n]
    );
  }

  async function onSave() {
    setMessage("Saving...");
    try {
      await save({ open, close, closedDays });
      setMessage("Saved ✓");
    } catch {
      setMessage("Could not save. Closing time must be after opening time.");
    }
  }

  return (
    <div style={card}>
      <h2 style={{ fontFamily: "var(--font-display)", marginBottom: 6 }}>
        Opening hours
      </h2>
      <p style={{ color: "#8a7468", marginBottom: 16 }}>
        Customers can only book between these times, on the days you are open.
      </p>

      <div style={{ display: "flex", gap: 16, flexWrap: "wrap", marginBottom: 18 }}>
        <label>
          Opens
          <br />
          <input style={input} type="time" value={open} onChange={(e) => setOpen(e.target.value)} />
        </label>
        <label>
          Closes
          <br />
          <input style={input} type="time" value={close} onChange={(e) => setClose(e.target.value)} />
        </label>
      </div>

      <p style={{ marginBottom: 8 }}>Tap the days you are CLOSED:</p>
      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 20 }}>
        {days.map((d) => {
          const isClosed = closedDays.includes(d.n);
          return (
            <button
              key={d.n}
              type="button"
              onClick={() => toggleDay(d.n)}
              style={{
                ...input,
                cursor: "pointer",
                background: isClosed ? "#2a2220" : "#fffdfb",
                color: isClosed ? "#fff" : "#2a2220",
              }}
            >
              {d.label}
            </button>
          );
        })}
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
        <button className="primary-button" onClick={onSave}>
          Save hours
        </button>
        <span style={{ color: "#8a7468" }}>{message}</span>
      </div>
    </div>
  );
}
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

const smallBtn: React.CSSProperties = {
  padding: "8px 12px",
  borderRadius: 12,
  border: "1px solid #e6d8d0",
  background: "#fffdfb",
  font: "inherit",
  cursor: "pointer",
};

// "14:30" -> "2:30 PM"
function pretty(t: string) {
  const [h, m] = t.split(":").map(Number);
  const suffix = h >= 12 ? "PM" : "AM";
  return `${h % 12 || 12}:${String(m).padStart(2, "0")} ${suffix}`;
}

// "2026-12-15" -> "Tue, 15 Dec"
function prettyDate(d: string) {
  return new Date(`${d}T00:00:00`).toLocaleDateString("en-GB", {
    weekday: "short",
    day: "numeric",
    month: "short",
  });
}

// 07013582118 -> 2347013582118
function whatsappNumber(raw: string) {
  const digits = raw.replace(/\D/g, "");
  return digits.startsWith("0") ? "234" + digits.slice(1) : digits;
}

type Status = "pending" | "confirmed" | "done" | "cancelled";

export default function BookingsEditor() {
  const bookings = useQuery(api.adminBookings.list);
  const setStatus = useMutation(api.adminBookings.setStatus);
  const [tab, setTab] = useState<"active" | "history">("active");

  async function change(id: Id<"bookings">, status: Status) {
    try {
      await setStatus({ id, status });
    } catch {
      alert("Could not update. Are you signed in as the owner?");
    }
  }

  const active = bookings?.filter((b) => b.status === "pending" || b.status === "confirmed") ?? [];
  const history = bookings?.filter((b) => b.status === "done" || b.status === "cancelled") ?? [];
  const shown = tab === "active" ? active : history;
  const newCount = bookings?.filter((b) => !b.seen && b.status === "pending").length ?? 0;

  return (
    <div style={card}>
      <h2 style={{ fontFamily: "var(--font-display)", marginBottom: 6 }}>
        Bookings{newCount > 0 ? ` · ${newCount} new` : ""}
      </h2>

      <div style={{ display: "flex", gap: 8, margin: "12px 0 16px" }}>
        <button
          style={{ ...smallBtn, background: tab === "active" ? "#2a2220" : "#fffdfb", color: tab === "active" ? "#fff" : "inherit" }}
          onClick={() => setTab("active")}
        >
          Upcoming ({active.length})
        </button>
        <button
          style={{ ...smallBtn, background: tab === "history" ? "#2a2220" : "#fffdfb", color: tab === "history" ? "#fff" : "inherit" }}
          onClick={() => setTab("history")}
        >
          History ({history.length})
        </button>
      </div>

      {bookings === undefined && <p>Loading...</p>}
      {bookings === null && <p style={{ color: "#8a7468" }}>Only the owner can see bookings.</p>}
      {bookings && shown.length === 0 && (
        <p style={{ color: "#8a7468" }}>Nothing here yet.</p>
      )}

      {shown.map((b) => {
        const msg =
          b.status === "confirmed"
            ? `Hi ${b.customerName}, your ${b.serviceName} on ${prettyDate(b.date)} at ${pretty(b.time)} is confirmed. See you then! - Tega`
            : `Hi ${b.customerName}, this is Tega about your ${b.serviceName} booking on ${prettyDate(b.date)} at ${pretty(b.time)}.`;

        return (
          <div
            key={b._id}
            style={{
              padding: "14px 0",
              borderTop: "1px solid #eee2db",
              opacity: b.status === "cancelled" ? 0.5 : 1,
            }}
          >
            <p style={{ margin: 0 }}>
              <strong>{b.customerName}</strong>
              {!b.seen && b.status === "pending" && (
                <span style={{ color: "#b3261e", marginLeft: 8, fontSize: "0.85rem" }}>NEW</span>
              )}
              <span style={{ color: "#8a7468", marginLeft: 8, fontSize: "0.85rem" }}>
                {b.status}
              </span>
            </p>
            <p style={{ margin: "4px 0 10px", color: "#8a7468" }}>
              {b.serviceName} · {prettyDate(b.date)} at {pretty(b.time)}
            </p>

            <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
              <a
                style={{ ...smallBtn, textDecoration: "none", color: "inherit" }}
                href={`https://wa.me/${whatsappNumber(b.whatsapp)}?text=${encodeURIComponent(msg)}`}
                target="_blank"
                rel="noreferrer"
              >
                WhatsApp
              </a>
              {b.status === "pending" && (
                <button style={smallBtn} onClick={() => change(b._id, "confirmed")}>Confirm</button>
              )}
              {(b.status === "pending" || b.status === "confirmed") && (
                <>
                  <button style={smallBtn} onClick={() => change(b._id, "done")}>Done</button>
                  <button
                    style={smallBtn}
                    onClick={() => {
                      if (confirm("Cancel this booking?")) change(b._id, "cancelled");
                    }}
                  >
                    Cancel
                  </button>
                </>
              )}
              {(b.status === "done" || b.status === "cancelled") && (
                <button style={smallBtn} onClick={() => change(b._id, "pending")}>Restore</button>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
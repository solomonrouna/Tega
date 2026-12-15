"use client";

import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";

const card: React.CSSProperties = {
  background: "#fff",
  borderRadius: 20,
  padding: 24,
  boxShadow: "0 10px 30px rgba(60, 40, 30, 0.08)",
  marginBottom: 24,
};

const naira = (n: number) => "₦" + n.toLocaleString("en-NG");

function ymd(d: Date) {
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${m}-${day}`;
}

const sum = (list: { servicePrice: number }[]) =>
  list.reduce((s, b) => s + b.servicePrice, 0);

export default function EarningsView() {
  const bookings = useQuery(api.adminBookings.list);

  if (bookings === undefined) return <div style={card}>Loading...</div>;
  if (bookings === null)
    return <div style={card}>Only the owner can see earnings.</div>;

  const now = new Date();
  const today = ymd(now);
  const dow = (now.getDay() + 6) % 7; // Monday = 0
  const weekStart = ymd(new Date(now.getFullYear(), now.getMonth(), now.getDate() - dow));
  const weekEnd = ymd(new Date(now.getFullYear(), now.getMonth(), now.getDate() - dow + 6));
  const thisMonth = today.slice(0, 7);
  const lastMonth = ymd(new Date(now.getFullYear(), now.getMonth() - 1, 1)).slice(0, 7);

  const done = bookings.filter((b) => b.status === "done");
  const week = done.filter((b) => b.date >= weekStart && b.date <= weekEnd);
  const month = done.filter((b) => b.date.startsWith(thisMonth));
  const prev = done.filter((b) => b.date.startsWith(lastMonth));
  const upcoming = bookings.filter(
    (b) => (b.status === "confirmed" || b.status === "pending") && b.date >= today
  );

  const byService = new Map<string, { count: number; total: number }>();
  for (const b of done) {
    const cur = byService.get(b.serviceName) ?? { count: 0, total: 0 };
    cur.count += 1;
    cur.total += b.servicePrice;
    byService.set(b.serviceName, cur);
  }
  const top = [...byService.entries()]
    .sort((a, b) => b[1].total - a[1].total)
    .slice(0, 5);

  const stat: React.CSSProperties = { ...card, marginBottom: 0, flex: "1 1 200px" };
  const label: React.CSSProperties = { margin: 0, color: "#8a7468", fontSize: "0.85rem" };
  const big: React.CSSProperties = {
    fontFamily: "var(--font-display)",
    fontSize: "1.8rem",
    margin: "6px 0 0",
  };

  return (
    <>
      <div style={{ display: "flex", gap: 16, flexWrap: "wrap", marginBottom: 24 }}>
        <div style={stat}>
          <p style={label}>THIS WEEK</p>
          <p style={big}>{naira(sum(week))}</p>
          <p style={label}>{week.length} done</p>
        </div>
        <div style={stat}>
          <p style={label}>THIS MONTH</p>
          <p style={big}>{naira(sum(month))}</p>
          <p style={label}>{month.length} done</p>
        </div>
      </div>

      <div style={card}>
        <p style={{ margin: 0 }}>
          Last month: <strong>{naira(sum(prev))}</strong>
          {sum(month) > sum(prev) && sum(prev) > 0 ? " · you're ahead of last month 🎉" : ""}
        </p>
        <p style={{ margin: "8px 0 0", color: "#8a7468" }}>
          Coming up: <strong>{naira(sum(upcoming))}</strong> from {upcoming.length} booking
          {upcoming.length === 1 ? "" : "s"}
        </p>
      </div>

      <div style={card}>
        <h3 style={{ fontFamily: "var(--font-display)", marginTop: 0 }}>
          Top services
        </h3>
        {top.length === 0 ? (
          <p style={{ color: "#8a7468" }}>
            Nothing yet. Mark bookings as Done and they show up here.
          </p>
        ) : (
          top.map(([name, v]) => (
            <div
              key={name}
              style={{
                display: "flex",
                justifyContent: "space-between",
                padding: "10px 0",
                borderTop: "1px solid #f0e4dd",
              }}
            >
              <span>
                {name} <span style={{ color: "#8a7468" }}>×{v.count}</span>
              </span>
              <strong>{naira(v.total)}</strong>
            </div>
          ))
        )}
      </div>

      <p style={{ color: "#8a7468", fontSize: "0.85rem", textAlign: "center" }}>
        Earnings count bookings marked Done.
      </p>
    </>
  );
}
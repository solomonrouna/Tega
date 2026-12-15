"use client";

import { useState } from "react";
import Link from "next/link";
import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";

// 90 -> "1 hr 30 min", 180 -> "3 hrs", 45 -> "45 min"
function formatTime(minutes: number) {
  if (minutes < 60) return `${minutes} min`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  const hrs = `${h} ${h === 1 ? "hr" : "hrs"}`;
  return m === 0 ? hrs : `${hrs} ${m} min`;
}

// Decides which tab a service belongs to, from the start of its name.
function groupOf(name: string) {
  const n = name.toLowerCase();
  if (n.startsWith("acrylic")) return "Acrylic";
  if (n.startsWith("gel x") || n.startsWith("gelx")) return "Gel X";
  if (n.startsWith("toe")) return "Toes";
  return "Other";
}

const tabOrder = ["Acrylic", "Gel X", "Toes", "Other"];

const css = `
.svc-tabs {
  display: flex;
  gap: 10px;
  justify-content: center;
  flex-wrap: wrap;
  margin: 0 auto 22px;
}
.svc-tab {
  border: 1px solid #e6d8d0;
  background: #fff;
  color: #2a2220;
  padding: 10px 20px;
  border-radius: 999px;
  font: inherit;
  cursor: pointer;
  transition: transform .2s ease, background .25s ease, color .25s ease, box-shadow .25s ease;
}
.svc-tab:hover {
  transform: translateY(-2px);
  box-shadow: 0 8px 18px rgba(60, 40, 30, 0.12);
}
.svc-tab[aria-selected="true"] {
  background: #2a2220;
  color: #fff;
  border-color: #2a2220;
}
.svc-tab small {
  opacity: .6;
  margin-left: 6px;
}
.svc-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: 12px;
  max-width: 1000px;
  margin: 0 auto;
}
.svc-row {
  position: relative;
  overflow: hidden;
  display: flex;
  align-items: center;
  justify-content: space-between;
  gap: 12px;
  padding: 16px 18px;
  border-radius: 16px;
  background: #fff;
  box-shadow: 0 6px 20px rgba(60, 40, 30, 0.07);
  text-decoration: none;
  color: #2a2220;
  animation: svc-in .45s ease backwards;
  animation-delay: calc(var(--i) * 45ms);
  transition: transform .25s ease, box-shadow .25s ease;
}
.svc-row::before {
  content: "";
  position: absolute;
  left: 0;
  top: 0;
  bottom: 0;
  width: 4px;
  background: #b07d6a;
  transform: scaleY(0);
  transition: transform .25s ease;
}
.svc-row:hover {
  transform: translateY(-4px);
  box-shadow: 0 16px 30px rgba(60, 40, 30, 0.14);
}
.svc-row:hover::before {
  transform: scaleY(1);
}
.svc-row:active {
  transform: scale(.98);
}
.svc-price {
  font-weight: 600;
  white-space: nowrap;
  transition: color .2s ease;
}
.svc-row:hover .svc-price {
  color: #b07d6a;
}
.svc-arrow {
  display: inline-block;
  margin-left: 8px;
  color: #b07d6a;
  transition: transform .25s ease;
}
.svc-row:hover .svc-arrow {
  transform: translateX(5px);
}
.svc-note {
  max-width: 1000px;
  margin: 24px auto 0;
  padding: 18px 20px;
  border-radius: 16px;
  background: #fbf3ee;
  border: 1px dashed #e0c9bd;
  color: #2a2220;
  animation: svc-in .5s ease .2s backwards;
}
.svc-note h4 {
  font-family: var(--font-display);
  font-size: 1.05rem;
  margin: 0 0 10px;
}
.svc-note ul {
  margin: 0;
  padding-left: 18px;
  display: grid;
  gap: 6px;
  font-size: 0.92rem;
  color: #6b5a52;
}
.svc-note li::marker {
  color: #b07d6a;
}
@keyframes svc-in {
  from { opacity: 0; transform: translateY(14px); }
  to { opacity: 1; transform: none; }
}
@media (max-width: 600px) {
  .svc-grid { grid-template-columns: 1fr; gap: 8px; }
  .svc-row { padding: 12px 14px; }
}
@media (prefers-reduced-motion: reduce) {
  .svc-row, .svc-note { animation: none; transition: none; }
  .svc-tab { transition: none; }
}
`;

export default function HomeServices() {
  const services = useQuery(api.services.list);
  const [chosen, setChosen] = useState<string | null>(null);

  if (services === undefined) {
    return <div className="service-placeholder">Loading...</div>;
  }

  if (services.length === 0) {
    return (
      <div className="service-placeholder">
        Services and prices will appear here soon.
      </div>
    );
  }

  const groups = tabOrder
    .map((label) => ({
      label,
      items: services
        .filter((s) => groupOf(s.name) === label)
        .sort((a, b) => a.price - b.price),
    }))
    .filter((g) => g.items.length > 0);

  const active = groups.find((g) => g.label === chosen) ?? groups[0];

  return (
    <div>
      <style>{css}</style>

      <div className="svc-tabs" role="tablist">
        {groups.map((g) => (
          <button
            key={g.label}
            role="tab"
            aria-selected={g.label === active.label}
            className="svc-tab"
            onClick={() => setChosen(g.label)}
          >
            {g.label}
            <small>{g.items.length}</small>
          </button>
        ))}
      </div>

      <div className="svc-grid" key={active.label}>
        {active.items.map((s, i) => (
          <Link
            key={s._id}
            href="/book"
            className="svc-row"
            style={{ "--i": i } as React.CSSProperties}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 12, minWidth: 0 }}>
              {s.imageUrl && (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={s.imageUrl}
                  alt=""
                  style={{
                    width: 44,
                    height: 44,
                    borderRadius: "50%",
                    objectFit: "cover",
                    flexShrink: 0,
                  }}
                />
              )}
              <div style={{ minWidth: 0 }}>
                <h3
                  style={{
                    fontFamily: "var(--font-display)",
                    fontSize: "1.05rem",
                    margin: 0,
                  }}
                >
                  {s.name}
                </h3>
                <p style={{ margin: "2px 0 0", fontSize: "0.85rem", color: "#8a7468" }}>
                  {formatTime(s.minutes)}
                </p>
              </div>
            </div>

            <span>
              <span className="svc-price">₦{s.price.toLocaleString()}</span>
              <span className="svc-arrow">→</span>
            </span>
          </Link>
        ))}
      </div>

      <div className="svc-note">
        <h4>Good to know</h4>
        <ul>
          <li>Press-on sets cost an extra ₦1,900.</li>
          <li>Home service has an extra fee, aside from transport.</li>
          <li>Extra designs have an extra fee.</li>
          <li>Removing a previous set has an extra fee.</li>
          <li>5% discount on nail sets under ₦10k.</li>
          <li>10% discount on nail sets above ₦10k.</li>
        </ul>
      </div>

      <div style={{ textAlign: "center", marginTop: 28 }}>
        <Link href="/book" className="primary-button">
          Book your appointment
        </Link>
      </div>
    </div>
  );
}
"use client";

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

export default function HomeServices() {
  const services = useQuery(api.services.list);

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

  return (
    <div>
      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fill, minmax(190px, 1fr))",
          gap: 14,
          maxWidth: 1000,
          margin: "0 auto",
        }}
      >
        {services.map((s) => (
          <Link
            key={s._id}
            href="/book"
            style={{
              position: "relative",
              display: "block",
              aspectRatio: "4 / 5",
              borderRadius: 18,
              overflow: "hidden",
              background: "#f0e4dd",
              boxShadow: "0 10px 30px rgba(60, 40, 30, 0.08)",
              textDecoration: "none",
            }}
          >
            {s.imageUrl && (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={s.imageUrl}
                alt={s.name}
                style={{
                  position: "absolute",
                  inset: 0,
                  width: "100%",
                  height: "100%",
                  objectFit: "cover",
                }}
              />
            )}
            <div
              style={{
                position: "absolute",
                left: 0,
                right: 0,
                bottom: 0,
                padding: "28px 14px 12px",
                color: "#fff",
                background:
                  "linear-gradient(to top, rgba(30,20,15,0.75), rgba(30,20,15,0))",
              }}
            >
              <h3
                style={{
                  fontFamily: "var(--font-display)",
                  fontSize: "1.05rem",
                  margin: 0,
                }}
              >
                {s.name}
              </h3>
              <p style={{ margin: "2px 0 0", fontSize: "0.85rem", opacity: 0.9 }}>
                {formatTime(s.minutes)} · ₦{s.price.toLocaleString()}
              </p>
            </div>
          </Link>
        ))}
      </div>

      <div style={{ textAlign: "center", marginTop: 28 }}>
        <Link href="/book" className="primary-button">
          Book your appointment
        </Link>
      </div>
    </div>
  );
}
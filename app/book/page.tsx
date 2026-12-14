"use client";

import { useState } from "react";
import Link from "next/link";
import { useMutation, useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";

const input: React.CSSProperties = {
  width: "100%",
  padding: "12px 14px",
  borderRadius: 12,
  border: "1px solid #e6d8d0",
  font: "inherit",
  marginTop: 6,
  marginBottom: 16,
  background: "#fffdfb",
};

// "14:30" -> "2:30 PM"
function pretty(t: string) {
  const [h, m] = t.split(":").map(Number);
  const suffix = h >= 12 ? "PM" : "AM";
  return `${h % 12 || 12}:${String(m).padStart(2, "0")} ${suffix}`;
}

function formatTime(minutes: number) {
  if (minutes < 60) return `${minutes} min`;
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  const hrs = `${h} ${h === 1 ? "hr" : "hrs"}`;
  return m === 0 ? hrs : `${hrs} ${m} min`;
}

// 07013582118 -> 2347013582118
function whatsappNumber(raw: string) {
  const digits = raw.replace(/\D/g, "");
  return digits.startsWith("0") ? "234" + digits.slice(1) : digits;
}

export default function BookPage() {
  const services = useQuery(api.services.list);
  const profile = useQuery(api.profile.get);
  const create = useMutation(api.booking.create);

  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [serviceId, setServiceId] = useState<Id<"services"> | "">("");
  const [date, setDate] = useState("");
  const [time, setTime] = useState("");
  const [name, setName] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [error, setError] = useState("");
  const [sending, setSending] = useState(false);
  const [done, setDone] = useState(false);

  const slots = useQuery(
    api.booking.slots,
    serviceId && date ? { date, serviceId } : "skip"
  );

  const service = services?.find((s) => s._id === serviceId);

  async function onSubmit() {
    setError("");
    if (!serviceId || !date || !time || !name || !whatsapp) {
      setError("Please fill in your name and WhatsApp number.");
      return;
    }
    setSending(true);
    try {
      await create({ customerName: name, whatsapp, serviceId, date, time });
      setDone(true);
    } catch (e) {
      const msg = e instanceof Error ? e.message : "";
      if (msg.includes("just taken")) {
        setError("Sorry, that time was just taken. Please pick another.");
        setTime("");
        setStep(2);
      } else {
        setError("Could not book. Please check your details and try again.");
      }
    }
    setSending(false);
  }

  const page: React.CSSProperties = {
    minHeight: "100vh",
    background: "#f6ece6",
    padding: "40px 20px",
    fontFamily: "var(--font-body)",
    color: "#2a2220",
  };

  const panel: React.CSSProperties = {
    maxWidth: 520,
    margin: "0 auto",
    background: "#fff",
    borderRadius: 24,
    padding: 28,
    boxShadow: "0 10px 30px rgba(60, 40, 30, 0.08)",
  };

  const heading: React.CSSProperties = {
    fontFamily: "var(--font-display)",
    fontSize: "1.8rem",
    marginBottom: 6,
  };

  const backLink: React.CSSProperties = {
    background: "none",
    border: "none",
    color: "#8a7468",
    font: "inherit",
    cursor: "pointer",
    padding: 0,
    marginBottom: 14,
  };

  // ---------- Done ----------
  if (done && service) {
    const text = `Hi Tega! I just booked ${service.name} for ${date} at ${pretty(time)}. My name is ${name}.`;
    return (
      <main style={page}>
        <div style={{ ...panel, textAlign: "center" }}>
          <h1 style={heading}>You&apos;re booked 🎉</h1>
          <p style={{ marginBottom: 6 }}>
            {service.name} · {date} at {pretty(time)}
          </p>
          <p style={{ color: "#8a7468", marginBottom: 22 }}>
            Tega will confirm your appointment on WhatsApp.
          </p>
          {profile?.whatsapp && (
            <a
              className="primary-button"
              href={`https://wa.me/${whatsappNumber(profile.whatsapp)}?text=${encodeURIComponent(text)}`}
              target="_blank"
              rel="noreferrer"
            >
              Message Tega on WhatsApp
            </a>
          )}
          <p style={{ marginTop: 20 }}>
            <Link href="/" style={{ color: "#8a7468" }}>
              ← Back to website
            </Link>
          </p>
        </div>
      </main>
    );
  }

  return (
    <main style={page}>
      <div style={panel}>
        {step === 1 ? (
          <Link href="/" style={{ ...backLink, display: "inline-block" }}>
            ← Back to website
          </Link>
        ) : (
          <button style={backLink} onClick={() => setStep((step - 1) as 1 | 2)}>
            ← Back
          </button>
        )}

        <p style={{ color: "#8a7468", marginBottom: 4 }}>Step {step} of 3</p>

        {/* ---------- Step 1: service ---------- */}
        {step === 1 && (
          <>
            <h1 style={heading}>Choose a service</h1>
            <div style={{ marginTop: 14 }}>
              {services === undefined && <p>Loading...</p>}
              {services?.length === 0 && (
                <p style={{ color: "#8a7468" }}>No services yet. Please check back soon.</p>
              )}
              {services?.map((s) => (
                <button
                  key={s._id}
                  type="button"
                  onClick={() => {
                    setServiceId(s._id);
                    setTime("");
                    setStep(2);
                  }}
                  style={{
                    display: "flex",
                    justifyContent: "space-between",
                    alignItems: "center",
                    width: "100%",
                    padding: "16px 4px",
                    background: "none",
                    border: "none",
                    borderBottom: "1px solid #eee2db",
                    font: "inherit",
                    cursor: "pointer",
                    textAlign: "left",
                    color: "inherit",
                  }}
                >
                  <span>
                    {s.name}
                    <br />
                    <small style={{ color: "#8a7468" }}>{formatTime(s.minutes)}</small>
                  </span>
                  <span>₦{s.price.toLocaleString()}</span>
                </button>
              ))}
            </div>
          </>
        )}

        {/* ---------- Step 2: day and time ---------- */}
        {step === 2 && (
          <>
            <h1 style={heading}>Pick a day and time</h1>
            {service && (
              <p style={{ color: "#8a7468", marginBottom: 16 }}>
                {service.name} · {formatTime(service.minutes)}
              </p>
            )}

            <input
              style={input}
              type="date"
              value={date}
              onChange={(e) => {
                setDate(e.target.value);
                setTime("");
                setError("");
              }}
            />

            {!date && <p style={{ color: "#8a7468" }}>Choose a day to see free times.</p>}
            {date && slots === undefined && <p>Checking times...</p>}
            {slots?.length === 0 && (
              <p style={{ color: "#8a7468" }}>
                No times free on this day. Please try another day.
              </p>
            )}

            <div style={{ display: "flex", flexWrap: "wrap", gap: 8, marginBottom: 20 }}>
              {slots?.map((t) => (
                <button
                  key={t}
                  type="button"
                  onClick={() => setTime(t)}
                  style={{
                    padding: "10px 14px",
                    borderRadius: 12,
                    border: "1px solid #e6d8d0",
                    background: time === t ? "#2a2220" : "#fffdfb",
                    color: time === t ? "#fff" : "#2a2220",
                    font: "inherit",
                    cursor: "pointer",
                  }}
                >
                  {pretty(t)}
                </button>
              ))}
            </div>

            {error && <p style={{ color: "#b3261e", marginBottom: 12 }}>{error}</p>}

            {time && (
              <button className="primary-button" onClick={() => setStep(3)}>
                Continue
              </button>
            )}
          </>
        )}

        {/* ---------- Step 3: details ---------- */}
        {step === 3 && (
          <>
            <h1 style={heading}>Your details</h1>
            {service && (
              <p style={{ color: "#8a7468", marginBottom: 16 }}>
                {service.name} · {date} at {pretty(time)}
              </p>
            )}

            <label>
              Your name
              <input style={input} value={name} onChange={(e) => setName(e.target.value)} />
            </label>
            <label>
              Your WhatsApp number
              <input
                style={input}
                type="tel"
                placeholder="0701 234 5678"
                value={whatsapp}
                onChange={(e) => setWhatsapp(e.target.value)}
              />
            </label>

            {error && <p style={{ color: "#b3261e", marginBottom: 12 }}>{error}</p>}

            <button className="primary-button" onClick={onSubmit} disabled={sending}>
              {sending ? "Booking..." : "Book appointment"}
            </button>
          </>
        )}
      </div>
    </main>
  );
}
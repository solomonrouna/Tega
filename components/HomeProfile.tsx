"use client";

import { useQuery } from "convex/react";
import { api } from "@/convex/_generated/api";

const fallbackPhoto =
  "https://images.unsplash.com/photo-1604654894610-df63bc536371?auto=format&fit=crop&w=1200&q=90";

// Her cover photo (or the default one until she uploads).
export function HeroPhoto() {
  const profile = useQuery(api.profile.get);
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={profile?.coverImageUrl ?? fallbackPhoto}
      alt="Nails by Tega"
      fetchPriority="high"
    />
  );
}

// Her "about" text (or the default until she writes one).
export function AboutText() {
  const profile = useQuery(api.profile.get);
  return (
    <p>
      {profile?.description ||
        "A personal nail experience focused on beautiful work, thoughtful details and making you feel good."}
    </p>
  );
}

// 07013582118 -> 2347013582118 (what WhatsApp links need)
function whatsappNumber(raw: string) {
  const digits = raw.replace(/\D/g, "");
  return digits.startsWith("0") ? "234" + digits.slice(1) : digits;
}

// "@nails_by_tega" or "nails_by_tega" -> "nails_by_tega"
function instagramHandle(raw: string) {
  return raw.replace(/^@/, "").replace(/\s/g, "");
}

// Contact links, shown only for the details she has filled in.
export function ContactLinks() {
  const profile = useQuery(api.profile.get);
  if (!profile) return null;

  const link: React.CSSProperties = { color: "inherit", textDecoration: "underline" };

  return (
    <p style={{ marginTop: 20, display: "flex", gap: 20, justifyContent: "center", flexWrap: "wrap" }}>
      {profile.whatsapp && (
        <a href={`https://wa.me/${whatsappNumber(profile.whatsapp)}`} target="_blank" rel="noreferrer" style={link}>
          WhatsApp
        </a>
      )}
      {profile.instagram && (
        <a href={`https://instagram.com/${instagramHandle(profile.instagram)}`} target="_blank" rel="noreferrer" style={link}>
          Instagram
        </a>
      )}
      {profile.phone && (
        <a href={`tel:${profile.phone}`} style={link}>
          Call {profile.phone}
        </a>
      )}
    </p>
  );
}
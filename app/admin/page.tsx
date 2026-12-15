"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useMutation, useQuery } from "convex/react";
import { useAuthActions } from "@convex-dev/auth/react";
import { useRouter } from "next/navigation";
import { api } from "@/convex/_generated/api";
import type { Id } from "@/convex/_generated/dataModel";
import ServicesEditor from "@/components/ServicesEditor";
import HoursEditor from "@/components/HoursEditor";
import BookingsEditor from "@/components/BookingEditor";
import BlockedEditor from "@/components/BlockedEditor";
import GalleryEditor from "@/components/GalleryEditor";
import TodayView from "@/components/TodayView";
import EarningsView from "@/components/EarningsView";
import MusicPlayer from "@/components/MusicPlayer";

const card: React.CSSProperties = {
  background: "#fff",
  borderRadius: 20,
  padding: 24,
  boxShadow: "0 10px 30px rgba(60, 40, 30, 0.08)",
  marginBottom: 24,
};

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

const tabs = [
  { id: "today", label: "Today" },
  { id: "bookings", label: "Bookings" },
  { id: "earnings", label: "Earnings" },
  { id: "services", label: "Services" },
  { id: "gallery", label: "Gallery" },
  { id: "hours", label: "Hours" },
  { id: "profile", label: "Profile" },
] as const;

type TabId = (typeof tabs)[number]["id"];

// ---------------- Profile tab ----------------
function ProfileEditor() {
  const profile = useQuery(api.profile.get);
  const save = useMutation(api.profile.save);
  const generateUploadUrl = useMutation(api.profile.generateUploadUrl);

  const [loaded, setLoaded] = useState(false);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [phone, setPhone] = useState("");
  const [whatsapp, setWhatsapp] = useState("");
  const [instagram, setInstagram] = useState("");
  const [profileImage, setProfileImage] = useState<Id<"_storage"> | undefined>();
  const [coverImage, setCoverImage] = useState<Id<"_storage"> | undefined>();
  const [profilePreview, setProfilePreview] = useState<string | null>(null);
  const [coverPreview, setCoverPreview] = useState<string | null>(null);
  const [message, setMessage] = useState("");

  useEffect(() => {
    if (profile === undefined || loaded) return;
    if (profile) {
      setName(profile.name);
      setDescription(profile.description);
      setPhone(profile.phone);
      setWhatsapp(profile.whatsapp);
      setInstagram(profile.instagram);
      setProfileImage(profile.profileImage);
      setCoverImage(profile.coverImage);
      setProfilePreview(profile.profileImageUrl);
      setCoverPreview(profile.coverImageUrl);
    }
    setLoaded(true);
  }, [profile, loaded]);

  async function upload(file: File): Promise<Id<"_storage">> {
    const url = await generateUploadUrl();
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": file.type },
      body: file,
    });
    const { storageId } = await res.json();
    return storageId;
  }

  async function pickImage(file: File | undefined, kind: "profile" | "cover") {
    if (!file) return;
    setMessage("Uploading photo...");
    try {
      const id = await upload(file);
      const preview = URL.createObjectURL(file);
      if (kind === "profile") {
        setProfileImage(id);
        setProfilePreview(preview);
      } else {
        setCoverImage(id);
        setCoverPreview(preview);
      }
      setMessage("Photo ready. Press Save changes.");
    } catch {
      setMessage("Photo upload failed. Are you signed in as the owner?");
    }
  }

  async function onSave() {
    setMessage("Saving...");
    try {
      await save({ name, description, phone, whatsapp, instagram, profileImage, coverImage });
      setMessage("Saved ✓");
    } catch {
      setMessage("Could not save. Are you signed in as the owner?");
    }
  }

  return (
    <div style={card}>
      <h2 style={{ fontFamily: "var(--font-display)", marginBottom: 16 }}>
        Your business
      </h2>

      <label>
        Business name
        <input style={input} value={name} onChange={(e) => setName(e.target.value)} />
      </label>

      <label>
        About you
        <textarea
          style={{ ...input, minHeight: 110 }}
          value={description}
          onChange={(e) => setDescription(e.target.value)}
        />
      </label>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "0 16px" }}>
        <label>
          Phone
          <input style={input} value={phone} onChange={(e) => setPhone(e.target.value)} />
        </label>
        <label>
          WhatsApp number
          <input style={input} value={whatsapp} onChange={(e) => setWhatsapp(e.target.value)} />
        </label>
        <label>
          Instagram handle
          <input style={input} placeholder="nailsbytega" value={instagram} onChange={(e) => setInstagram(e.target.value)} />
        </label>
      </div>

      <div style={{ display: "flex", gap: 24, flexWrap: "wrap", marginBottom: 20 }}>
        <div>
          <p style={{ marginBottom: 6 }}>Profile photo</p>
          {profilePreview && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={profilePreview} alt="Profile" style={{ width: 90, height: 90, borderRadius: "50%", objectFit: "cover", display: "block", marginBottom: 8 }} />
          )}
          <input type="file" accept="image/*" onChange={(e) => pickImage(e.target.files?.[0], "profile")} />
        </div>
        <div>
          <p style={{ marginBottom: 6 }}>Cover photo (big photo on the homepage)</p>
          {coverPreview && (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={coverPreview} alt="Cover" style={{ width: 200, height: 120, borderRadius: 14, objectFit: "cover", display: "block", marginBottom: 8 }} />
          )}
          <input type="file" accept="image/*" onChange={(e) => pickImage(e.target.files?.[0], "cover")} />
        </div>
      </div>

      <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
        <button className="primary-button" onClick={onSave}>
          Save changes
        </button>
        <span style={{ color: "#8a7468" }}>{message}</span>
      </div>
    </div>
  );
}

// ---------------- The page ----------------
export default function Admin() {
  const { signOut } = useAuthActions();
  const router = useRouter();
  const [tab, setTab] = useState<TabId>("today");
  const bookings = useQuery(api.adminBookings.list);
  const newCount =
    bookings?.filter((b) => !b.seen && b.status === "pending").length ?? 0;

  const link: React.CSSProperties = {
    background: "none",
    border: "none",
    color: "#8a7468",
    font: "inherit",
    cursor: "pointer",
    padding: 0,
    textDecoration: "underline",
  };

  return (
    <main
      style={{
        minHeight: "100vh",
        background: "#f6ece6",
        padding: "32px 20px 48px",
        fontFamily: "var(--font-body)",
        color: "#2a2220",
      }}
    >
      <div style={{ maxWidth: 820, margin: "0 auto" }}>
        {/* Header */}
        <div
          style={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "baseline",
            flexWrap: "wrap",
            gap: 12,
            marginBottom: 20,
          }}
        >
          <h1 style={{ fontFamily: "var(--font-display)", fontSize: "2rem", margin: 0 }}>
            Welcome back, Tega
          </h1>
          <div style={{ display: "flex", gap: 18 }}>
            <Link href="/" style={{ color: "#8a7468" }}>
              View website
            </Link>
            <button
              style={link}
              onClick={async () => {
                await signOut();
                router.push("/login");
              }}
            >
              Sign out
            </button>
          </div>
        </div>

        {/* Tabs */}
        <div
          style={{
            display: "flex",
            gap: 8,
            overflowX: "auto",
            paddingBottom: 6,
            marginBottom: 20,
          }}
        >
          {tabs.map((t) => {
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                onClick={() => setTab(t.id)}
                style={{
                  padding: "10px 18px",
                  borderRadius: 999,
                  border: "1px solid #e6d8d0",
                  background: active ? "#2a2220" : "#fff",
                  color: active ? "#fff" : "#2a2220",
                  font: "inherit",
                  cursor: "pointer",
                  whiteSpace: "nowrap",
                }}
              >
                {t.label}
                {t.id === "bookings" && newCount > 0 && (
                  <span
                    style={{
                      marginLeft: 8,
                      background: "#b3261e",
                      color: "#fff",
                      borderRadius: 999,
                      padding: "1px 8px",
                      fontSize: "0.8rem",
                    }}
                  >
                    {newCount}
                  </span>
                )}
              </button>
            );
          })}
        </div>

        {/* One section at a time */}
        {tab === "today" && <TodayView />}
        {tab === "bookings" && <BookingsEditor />}
        {tab === "earnings" && <EarningsView />}
        {tab === "services" && <ServicesEditor />}
        {tab === "gallery" && <GalleryEditor />}
        {tab === "hours" && (
          <>
            <HoursEditor />
            <BlockedEditor />
          </>
        )}
        {tab === "profile" && <ProfileEditor />}

        <p
          style={{
            fontFamily: "var(--font-display)",
            fontStyle: "italic",
            fontSize: "0.95rem",
            color: "#8a7468",
            textAlign: "center",
            marginTop: 32,
          }}
        >
          &ldquo;Some things are made with so much care that they feel like a
          promise.&rdquo;
          <br />
          <span style={{ fontStyle: "normal", fontSize: "0.85rem" }}>
            A gift for you, from Ruona
          </span>
        </p>
      </div>

      <MusicPlayer />
    </main>
  );
}
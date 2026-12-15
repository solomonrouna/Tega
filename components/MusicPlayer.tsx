"use client";

import { useEffect, useState } from "react";

// The gift song. Paste the Spotify (or YouTube) link between the quotes.
const DEFAULT_LINK = "PASTE_YOUR_SPOTIFY_LINK_HERE";

function toEmbed(raw: string): { src: string; height: number } | null {
  try {
    const u = new URL(raw.trim());
    if (u.hostname.includes("spotify.com")) {
      const m = u.pathname.match(
        /\/(playlist|album|track|show|episode)\/([A-Za-z0-9]+)/
      );
      if (m)
        return { src: `https://open.spotify.com/embed/${m[1]}/${m[2]}`, height: 352 };
    }
    if (u.hostname.includes("youtube.com") || u.hostname.includes("youtu.be")) {
      const list = u.searchParams.get("list");
      if (list)
        return {
          src: `https://www.youtube.com/embed/videoseries?list=${list}`,
          height: 215,
        };
      const id = u.hostname.includes("youtu.be")
        ? u.pathname.slice(1)
        : u.searchParams.get("v");
      if (id) return { src: `https://www.youtube.com/embed/${id}`, height: 215 };
    }
  } catch {
    // not a valid link
  }
  return null;
}

const linkBtn: React.CSSProperties = {
  background: "none",
  border: "none",
  color: "#8a7468",
  textDecoration: "underline",
  font: "inherit",
  fontSize: "0.85rem",
  cursor: "pointer",
  padding: 0,
  marginRight: 14,
};

export default function MusicPlayer() {
  const [open, setOpen] = useState(false);
  const [started, setStarted] = useState(false);
  const [custom, setCustom] = useState("");
  const [changing, setChanging] = useState(false);
  const [text, setText] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    try {
      const link = localStorage.getItem("music-link") ?? "";
      if (link) setCustom(link);
    } catch {
      // storage unavailable
    }
  }, []);

  const active = custom || DEFAULT_LINK;
  const embed = toEmbed(active);
  const showInput = !embed || changing;
  const isGift = !custom && !!embed;

  function save() {
    if (!toEmbed(text)) {
      setError("https://open.spotify.com/track/6pk6E0SZxILzfaAGFngxEs?si=IhE_ge0EReKy2XWGAYK2kg&utm_source=copy-link&rowId=c87e96b81c2b92aa");
      return;
    }
    setError("");
    setCustom(text.trim());
    setChanging(false);
    try {
      localStorage.setItem("music-link", text.trim());
    } catch {
      // ignore
    }
  }

  function backToGift() {
    setCustom("");
    setText("");
    setChanging(false);
    try {
      localStorage.removeItem("music-link");
    } catch {
      // ignore
    }
  }

  return (
    <div style={{ position: "fixed", right: 16, bottom: 16, zIndex: 50 }}>
      <div
        style={{
          display: open ? "block" : "none",
          width: "min(340px, 92vw)",
          background: "#fff",
          borderRadius: 20,
          padding: 16,
          boxShadow: "0 10px 30px rgba(60, 40, 30, 0.18)",
          marginBottom: 12,
        }}
      >
        <p
          style={{
            fontFamily: "var(--font-display)",
            margin: "0 0 4px",
            fontSize: "1.05rem",
          }}
        >
          Your music 🎶
        </p>
        {isGift && !changing && (
          <p style={{ margin: "0 0 10px", color: "#8a7468", fontSize: "0.85rem" }}>
            A song from Ruona 💗
          </p>
        )}

        {showInput && (
          <>
            <input
              value={text}
              onChange={(e) => setText(e.target.value)}
              placeholder="Paste a Spotify or YouTube link"
              style={{
                width: "100%",
                padding: "10px 12px",
                borderRadius: 12,
                border: "1px solid #e6d8d0",
                font: "inherit",
                background: "#fffdfb",
                marginBottom: 8,
              }}
            />
            <div style={{ display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
              <button className="primary-button" onClick={save}>
                Use this
              </button>
              {changing && (
                <button style={linkBtn} onClick={() => setChanging(false)}>
                  Cancel
                </button>
              )}
              {changing && custom && (
                <button style={linkBtn} onClick={backToGift}>
                  Back to Ruona&apos;s song
                </button>
              )}
            </div>
            {error && (
              <p style={{ color: "#b3261e", fontSize: "0.85rem" }}>{error}</p>
            )}
          </>
        )}

        {embed && !changing && started && (
          <iframe
            src={embed.src}
            width="100%"
            height={embed.height}
            style={{ border: 0, borderRadius: 12 }}
            allow="autoplay; encrypted-media; clipboard-write; fullscreen; picture-in-picture"
            loading="lazy"
            title="Music player"
          />
        )}

        {embed && !changing && (
          <div style={{ marginTop: 8 }}>
            <button
              style={linkBtn}
              onClick={() => {
                setText(custom);
                setChanging(true);
              }}
            >
              Change playlist
            </button>
          </div>
        )}
      </div>

      <div style={{ display: "flex", justifyContent: "flex-end" }}>
        <button
          onClick={() => {
            setOpen(!open);
            setStarted(true);
          }}
          aria-label="Music"
          style={{
            width: 52,
            height: 52,
            borderRadius: "50%",
            border: "none",
            background: "#2a2220",
            color: "#fff",
            fontSize: "1.3rem",
            cursor: "pointer",
            boxShadow: "0 8px 20px rgba(60, 40, 30, 0.25)",
          }}
        >
          🎵
        </button>
      </div>
    </div>
  );
}
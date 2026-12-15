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

const small: React.CSSProperties = {
  padding: "8px 14px",
  borderRadius: 999,
  border: "1px solid #e6d8d0",
  background: "#fff",
  font: "inherit",
  fontSize: "0.9rem",
  cursor: "pointer",
  color: "#2a2220",
  textDecoration: "none",
};

// One note per day, in order. First note shows on this date.
const START = new Date(2026, 11, 15);

const loveNotes = [
  "I love you more today than yesterday, and yesterday I already loved you a lot.",
  "Your hands make beautiful things. Mine just want to hold yours.",
  "You are my favourite person in every room.",
  "Thank you for being soft in a world that doesn't always deserve it.",
  "Whatever happens today, you're already enough. You always have been.",
  "I built this little corner of the internet for you, because you deserve a place that feels like you.",
  "When I think of home, I think of you.",
  "You make ordinary days feel like something worth celebrating.",
  "I'm so proud of you, Tega. Not just for what you do, but for who you are.",
  "Every client who sits with you is lucky. So am I.",
  "Take a breath. Drink some water. I love you.",
  "Your smile is my favourite notification.",
  "You don't have to be perfect. You're already my everything.",
  "If love had a colour, it would be whatever shade you pick today.",
  "I'd choose you in every lifetime, in every season.",
  "You're gentle, you're brave, and you're mine. I'm the luckiest.",
  "Rest is part of the work too. Be kind to yourself today.",
  "Thank you for believing in us, even on the hard days.",
  "You are the calm in my loudest thoughts.",
  "One day we'll look back at this little studio and smile at how it all began.",
  "I love how you care about every tiny detail. It's exactly how you love, too.",
  "You make me want to be better, softer and more patient.",
  "My heart has your name written on it, in the prettiest shade.",
  "Today I'm cheering for you, quietly and loudly at the same time.",
  "Your talent is big, but your heart is bigger.",
  "Missing you is just my heart's way of saying I love you louder.",
  "You deserve rest, joy, and someone who never lets you carry things alone.",
  "I'm here, always, in your corner.",
  "No matter how busy it gets, you're never one of my tasks. You're my favourite part.",
  "Thank you for loving me on the days I'm hard to love.",
  "If today feels heavy, lean on me. I've got you.",
  "You're proof that the best things are made slowly and with love.",
  "I'm so lucky I get to watch you grow into everything you dream of.",
  "Every set you finish is a little piece of your heart on someone's hands.",
  "You're beautiful inside and out, and I'm still looking for the words.",
  "Hold your head up, my love. You're doing wonderfully.",
  "I fell for you once. Somehow I keep falling every single day.",
  "Dreams like yours need time. I'll be right beside you the whole way.",
  "You are loved. Fully, deeply, and without conditions.",
  "Some people find love once. I get to find it in you every morning.",
  "Be proud of how far you've come. I always am.",
  "On the days you doubt yourself, remember I never do.",
  "You turned a simple idea into something real. That's magic.",
  "I hope today gives you everything you give to others.",
  "There's no one I'd rather share my little victories with.",
  "Your laugh is my favourite sound in the whole world.",
  "I love the little things about you that no one else notices.",
  "Be gentle with yourself. You're someone I treasure.",
  "You make my world warmer.",
  "Even when I'm quiet, I'm thinking of you.",
  "Thank you for choosing me. I'll keep choosing you, always.",
  "May your day be full of good clients, good music and good news.",
  "You're not just my love. You're my best friend, my peace, my person.",
  "I'm proud to say your name out loud.",
  "Your dreams are safe with me. Let's chase them together.",
  "You light up a room without even trying.",
  "If I could, I'd hand you a day with no worries. Until then, here's all my love.",
  "Whenever you feel tired, remember how many people you've made feel beautiful.",
  "I'm not perfect, but my love for you is steady.",
  "You're the reason I believe in forever.",
  "Every day with you is my favourite day.",
  "Look at you, building something of your own. I'm in awe.",
  "May you always feel as precious as you are to me.",
  "I'd carry the world for you, but I know you'd carry it beautifully yourself.",
  "Nobody else has your heart, your style or your light.",
  "Today, I choose to love you louder.",
  "Thank you for every time you've forgiven me, held me and stayed.",
  "You're the best thing that ever happened to me.",
  "Just a reminder that someone out here is incredibly lucky to love you.",
  "You deserve every good thing coming your way.",
  "Your heart is the prettiest thing you wear.",
  "Even on slow days, you're moving forward. Keep going.",
  "I love you in the busy hours, in the quiet hours, and in all the hours between.",
  "You're my sweetest yes.",
  "I hope you feel how deeply you're cherished today.",
  "Close your eyes for a second and feel my hug.",
  "You're more than enough, more than I deserve, and exactly who I want.",
  "May today bring you easy clients, kind words and a long, warm evening.",
  "You are my favourite chapter and my favourite page.",
  "I'll keep loving you gently, patiently and for a very long time.",
  "The world is a little softer because you're in it.",
  "Count on me for the small things and the big things.",
  "Your love feels like a warm blanket on a cold night. Thank you.",
  "I promise to keep making space for your dreams.",
  "Some days I still can't believe you chose me.",
  "No matter how this day goes, I'll be proud of you at the end of it.",
  "You are the prettiest part of my every day.",
  "Thinking of you, as always.",
  "My love for you doesn't need a reason, but you give me a thousand.",
  "Happy to be yours, today and every day after.",
];

function localDate(d: Date) {
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${d.getFullYear()}-${m}-${day}`;
}

function toMinutes(t: string) {
  const [h, m] = t.split(":").map(Number);
  return h * 60 + (m || 0);
}

function waLink(phone: string, text: string) {
  let digits = phone.replace(/\D/g, "");
  if (digits.startsWith("0")) digits = "234" + digits.slice(1);
  return `https://wa.me/${digits}?text=${encodeURIComponent(text)}`;
}

export default function TodayView() {
  const bookings = useQuery(api.adminBookings.list);
  const setStatus = useMutation(api.adminBookings.setStatus);
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const t = setInterval(() => setNow(new Date()), 60000);
    return () => clearInterval(t);
  }, []);

  const hour = now.getHours();
  const greeting =
    hour < 12 ? "Good morning" : hour < 17 ? "Good afternoon" : "Good evening";

  const todayMidnight = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const daysSince = Math.round(
    (todayMidnight.getTime() - START.getTime()) / 86400000
  );
  const index =
    ((daysSince % loveNotes.length) + loveNotes.length) % loveNotes.length;
  const note = loveNotes[index];

  const today = localDate(now);
  const todays = (bookings ?? []).filter(
    (b) => b.date === today && b.status !== "cancelled"
  );
  const nowMin = now.getHours() * 60 + now.getMinutes();
  const next = todays.find(
    (b) => b.status !== "done" && toMinutes(b.time) >= nowMin
  );
  const minsAway = next ? toMinutes(next.time) - nowMin : 0;

  return (
    <>
      <div style={card}>
        <h2 style={{ fontFamily: "var(--font-display)", margin: 0 }}>
          {greeting}, Tega ✨
        </h2>
        <p style={{ color: "#8a7468", marginTop: 8 }}>
          {bookings === undefined
            ? "Loading your day..."
            : bookings === null
            ? "Only the owner can see bookings."
            : todays.length === 0
            ? "No appointments today. Enjoy the calm."
            : `You have ${todays.length} appointment${todays.length > 1 ? "s" : ""} today.`}
        </p>
      </div>

      {next && (
        <div style={{ ...card, background: "#2a2220", color: "#fff" }}>
          <p style={{ margin: 0, opacity: 0.7, fontSize: "0.85rem" }}>
            NEXT CLIENT
          </p>
          <h3 style={{ fontFamily: "var(--font-display)", margin: "6px 0" }}>
            {next.customerName} · {next.time}
          </h3>
          <p style={{ margin: 0, opacity: 0.85 }}>
            {next.serviceName}
            {minsAway > 0
              ? ` · in ${minsAway >= 60 ? `${Math.floor(minsAway / 60)}h ${minsAway % 60}m` : `${minsAway} min`}`
              : " · now"}
          </p>
        </div>
      )}

      {todays.length > 0 && (
        <div style={card}>
          <h3 style={{ fontFamily: "var(--font-display)", marginTop: 0 }}>
            Today&apos;s appointments
          </h3>
          {todays.map((b) => (
            <div
              key={b._id}
              style={{
                padding: "14px 0",
                borderTop: "1px solid #f0e4dd",
                opacity: b.status === "done" ? 0.55 : 1,
              }}
            >
              <div style={{ display: "flex", justifyContent: "space-between", gap: 12 }}>
                <strong>{b.time}</strong>
                <span style={{ color: "#8a7468", textTransform: "capitalize" }}>
                  {b.status}
                </span>
              </div>
              <div>{b.customerName} · {b.serviceName}</div>
              <div style={{ display: "flex", gap: 8, marginTop: 10, flexWrap: "wrap" }}>
                {b.status === "pending" && (
                  <button
                    style={small}
                    onClick={() => setStatus({ id: b._id, status: "confirmed" })}
                  >
                    Confirm
                  </button>
                )}
                {b.status !== "done" && (
                  <button
                    style={small}
                    onClick={() => setStatus({ id: b._id, status: "done" })}
                  >
                    Mark done
                  </button>
                )}
                <a
                  style={small}
                  target="_blank"
                  rel="noreferrer"
                  href={waLink(
                    b.whatsapp,
                    `Hi ${b.customerName}! This is a reminder of your ${b.serviceName} appointment today at ${b.time}. See you soon 💅`
                  )}
                >
                  WhatsApp reminder
                </a>
              </div>
            </div>
          ))}
        </div>
      )}

      <div style={{ ...card, background: "#fdf1ee", textAlign: "center" }}>
        <p
          style={{
            fontFamily: "var(--font-display)",
            fontStyle: "italic",
            fontSize: "1.1rem",
            margin: 0,
          }}
        >
          &ldquo;{note}&rdquo;
        </p>
        <p style={{ margin: "10px 0 0", color: "#8a7468", fontSize: "0.9rem" }}>
          Love, HoneyBee 💗
        </p>
      </div>
    </>
  );
}
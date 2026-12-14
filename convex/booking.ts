import { mutation, query, type QueryCtx } from "./_generated/server";
import { v } from "convex/values";
import { getHours } from "./hours";

const STEP = 30; // a new start time every 30 minutes
const LAGOS_OFFSET_MS = 60 * 60 * 1000; // Nigeria is UTC+1

function toMinutes(t: string) {
  const [h, m] = t.split(":").map(Number);
  return h * 60 + m;
}

function toTime(min: number) {
  const h = Math.floor(min / 60);
  const m = min % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}

// Works out which start times are free on a date for a service this long.
async function freeStarts(ctx: QueryCtx, date: string, duration: number) {
  const lagosNow = new Date(Date.now() + LAGOS_OFFSET_MS);
  const today = lagosNow.toISOString().slice(0, 10);
  if (date < today) return [];
  const nowMin = lagosNow.getUTCHours() * 60 + lagosNow.getUTCMinutes();

  // Her opening hours and days off.
  const hours = await getHours(ctx);
  const weekday = new Date(`${date}T00:00:00Z`).getUTCDay();
  if (hours.closedDays.includes(weekday)) return [];
  const OPEN = toMinutes(hours.open);
  const CLOSE = toMinutes(hours.close);

  // Days or times she blocked herself.
  const blocks = await ctx.db
    .query("blockedTimes")
    .withIndex("by_date", (q) => q.eq("date", date))
    .collect();
  if (blocks.some((b) => b.time === undefined)) return []; // whole day blocked

  const busy: { start: number; end: number }[] = [];
  for (const b of blocks) {
    if (b.time) busy.push({ start: toMinutes(b.time), end: toMinutes(b.time) + STEP });
  }

  // Bookings that already exist (cancelled ones don't count).
  const bookings = await ctx.db
    .query("bookings")
    .withIndex("by_date_time", (q) => q.eq("date", date))
    .collect();
  for (const b of bookings) {
    if (b.status === "cancelled") continue;
    const s = await ctx.db.get("services", b.serviceId);
    const start = toMinutes(b.time);
    busy.push({ start, end: start + (s?.minutes ?? 60) });
  }

  // A start time is free if the whole appointment fits between the busy parts.
  const out: string[] = [];
  for (let start = OPEN; start + duration <= CLOSE; start += STEP) {
    if (date === today && start <= nowMin) continue;
    const end = start + duration;
    if (busy.every((x) => end <= x.start || start >= x.end)) out.push(toTime(start));
  }
  return out;
}

// The booking page asks: which times are free?
export const slots = query({
  args: { date: v.string(), serviceId: v.id("services") },
  handler: async (ctx, { date, serviceId }) => {
    const service = await ctx.db.get("services", serviceId);
    if (!service) return [];
    return await freeStarts(ctx, date, service.minutes);
  },
});

// A customer books. The server re-checks, so two people can't take one slot.
export const create = mutation({
  args: {
    customerName: v.string(),
    whatsapp: v.string(),
    serviceId: v.id("services"),
    date: v.string(),
    time: v.string(),
  },
  handler: async (ctx, args) => {
    const name = args.customerName.trim();
    if (name.length < 1 || name.length > 80) throw new Error("Please enter your name");
    if (args.whatsapp.replace(/\D/g, "").length < 7) throw new Error("Please enter a valid WhatsApp number");
    if (!/^\d{4}-\d{2}-\d{2}$/.test(args.date)) throw new Error("Bad date");

    const service = await ctx.db.get("services", args.serviceId);
    if (!service) throw new Error("Service not found");

    const free = await freeStarts(ctx, args.date, service.minutes);
    if (!free.includes(args.time)) {
      throw new Error("Sorry, that time was just taken. Please pick another.");
    }

    await ctx.db.insert("bookings", {
      customerName: name,
      whatsapp: args.whatsapp.trim(),
      serviceId: args.serviceId,
      date: args.date,
      time: args.time,
      status: "pending",
      seen: false,
    });
  },
});
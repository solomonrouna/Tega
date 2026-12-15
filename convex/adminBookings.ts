import { mutation, query } from "./_generated/server";
import { v } from "convex/values";
import { requireOwner } from "./access";

// Owner only: all bookings, soonest first, with the service name.
// Anyone else just gets null (no data).
export const list = query({
  args: {},
  handler: async (ctx) => {
    try {
      await requireOwner(ctx);
    } catch {
      return null;
    }
    const bookings = await ctx.db.query("bookings").collect();
    bookings.sort((a, b) =>
      `${a.date} ${a.time}`.localeCompare(`${b.date} ${b.time}`)
    );
    return await Promise.all(
      bookings.map(async (b) => {
        const service = await ctx.db.get("services", b.serviceId);
        return {
          ...b,
          serviceName: service?.name ?? "(deleted service)",
          servicePrice: service?.price ?? 0,
          serviceMinutes: service?.minutes ?? 0,
        };
      })
    );
  },
});

// Owner only: confirm, cancel or mark done.
export const setStatus = mutation({
  args: {
    id: v.id("bookings"),
    status: v.union(
      v.literal("pending"),
      v.literal("confirmed"),
      v.literal("done"),
      v.literal("cancelled")
    ),
  },
  handler: async (ctx, { id, status }) => {
    await requireOwner(ctx);
    await ctx.db.patch("bookings", id, { status, seen: true });
  },
});
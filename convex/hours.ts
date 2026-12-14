import { mutation, query, type QueryCtx } from "./_generated/server";
import { v } from "convex/values";
import { requireOwner } from "./access";

// Her saved hours, or sensible defaults until she sets them.
// closedDays: 0 = Sunday, 1 = Monday ... 6 = Saturday
export async function getHours(ctx: QueryCtx) {
  const h = await ctx.db.query("hours").first();
  return h ?? { open: "09:00", close: "18:00", closedDays: [] as number[] };
}

export const get = query({
  args: {},
  handler: async (ctx) => await getHours(ctx),
});

export const save = mutation({
  args: {
    open: v.string(),
    close: v.string(),
    closedDays: v.array(v.number()),
  },
  handler: async (ctx, args) => {
    await requireOwner(ctx);
    const ok = /^\d{2}:\d{2}$/;
    if (!ok.test(args.open) || !ok.test(args.close)) throw new Error("Bad time");
    if (args.open >= args.close) throw new Error("Closing must be after opening");
    const existing = await ctx.db.query("hours").first();
    if (existing) {
      await ctx.db.patch("hours", existing._id, args);
    } else {
      await ctx.db.insert("hours", args);
    }
  },
});
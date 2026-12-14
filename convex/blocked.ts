import { mutation, query } from "./_generated/server";
import { v } from "convex/values";
import { requireOwner } from "./access";

// Owner only: everything she has blocked, soonest first.
export const list = query({
  args: {},
  handler: async (ctx) => {
    try {
      await requireOwner(ctx);
    } catch {
      return null;
    }
    const all = await ctx.db.query("blockedTimes").collect();
    return all.sort((a, b) =>
      `${a.date} ${a.time ?? ""}`.localeCompare(`${b.date} ${b.time ?? ""}`)
    );
  },
});

// time left empty = the whole day is blocked.
export const add = mutation({
  args: { date: v.string(), time: v.optional(v.string()) },
  handler: async (ctx, args) => {
    await requireOwner(ctx);
    if (!/^\d{4}-\d{2}-\d{2}$/.test(args.date)) throw new Error("Bad date");
    if (args.time && !/^\d{2}:\d{2}$/.test(args.time)) throw new Error("Bad time");
    await ctx.db.insert("blockedTimes", args);
  },
});

export const remove = mutation({
  args: { id: v.id("blockedTimes") },
  handler: async (ctx, { id }) => {
    await requireOwner(ctx);
    await ctx.db.delete("blockedTimes", id);
  },
});
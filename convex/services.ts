import { mutation, query } from "./_generated/server";
import { v } from "convex/values";
import { requireOwner } from "./access";

// Anyone can see the services (the public site needs them).
export const list = query({
  args: {},
  handler: async (ctx) => {
    const services = await ctx.db.query("services").collect();
    return await Promise.all(
      services.map(async (s) => ({
        ...s,
        imageUrl: s.image ? await ctx.storage.getUrl(s.image) : null,
      }))
    );
  },
});

export const add = mutation({
  args: {
    name: v.string(),
    price: v.number(),
    minutes: v.number(),
    image: v.optional(v.id("_storage")),
  },
  handler: async (ctx, args) => {
    await requireOwner(ctx);
    await ctx.db.insert("services", args);
  },
});

export const update = mutation({
  args: {
    id: v.id("services"),
    name: v.string(),
    price: v.number(),
    minutes: v.number(),
    image: v.optional(v.id("_storage")),
  },
  handler: async (ctx, { id, ...fields }) => {
    await requireOwner(ctx);
    await ctx.db.patch("services", id, fields);
  },
});

export const remove = mutation({
  args: { id: v.id("services") },
  handler: async (ctx, { id }) => {
    await requireOwner(ctx);
    await ctx.db.delete("services", id);
  },
});
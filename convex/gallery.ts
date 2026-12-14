import { mutation, query } from "./_generated/server";
import { v } from "convex/values";
import { requireOwner } from "./access";

// Anyone can see the gallery (the public site needs it). Newest first.
export const list = query({
  args: {},
  handler: async (ctx) => {
    const items = await ctx.db.query("gallery").order("desc").collect();
    return await Promise.all(
      items.map(async (g) => ({
        ...g,
        url: await ctx.storage.getUrl(g.image),
      }))
    );
  },
});

export const add = mutation({
  args: { image: v.id("_storage"), caption: v.optional(v.string()) },
  handler: async (ctx, args) => {
    await requireOwner(ctx);
    await ctx.db.insert("gallery", args);
  },
});

// Removes the photo from the gallery and deletes the file too.
export const remove = mutation({
  args: { id: v.id("gallery") },
  handler: async (ctx, { id }) => {
    await requireOwner(ctx);
    const item = await ctx.db.get("gallery", id);
    if (!item) return;
    await ctx.storage.delete(item.image);
    await ctx.db.delete("gallery", id);
  },
});
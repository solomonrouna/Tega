import { mutation, query } from "./_generated/server";
import { v } from "convex/values";
import { requireOwner } from "./access";

// Photos with no order number yet use their upload time (newest first).
function position(g: { order?: number; _creationTime: number }) {
  return g.order ?? -g._creationTime;
}

// Anyone can see the gallery (the public site needs it). In Tega's order.
export const list = query({
  args: {},
  handler: async (ctx) => {
    const items = await ctx.db.query("gallery").collect();
    items.sort((a, b) => position(a) - position(b));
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
    // A very small number, so a new photo shows first.
    await ctx.db.insert("gallery", { ...args, order: -Date.now() });
  },
});

// Moves one photo a step earlier ("left") or later ("right").
export const move = mutation({
  args: {
    id: v.id("gallery"),
    direction: v.union(v.literal("left"), v.literal("right")),
  },
  handler: async (ctx, { id, direction }) => {
    await requireOwner(ctx);
    const items = await ctx.db.query("gallery").collect();
    items.sort((a, b) => position(a) - position(b));

    const from = items.findIndex((g) => g._id === id);
    if (from === -1) return;
    const to = direction === "left" ? from - 1 : from + 1;
    if (to < 0 || to >= items.length) return;

    // Swap the two photos, then save a clean 0, 1, 2... order.
    [items[from], items[to]] = [items[to], items[from]];
    for (let i = 0; i < items.length; i++) {
      await ctx.db.patch("gallery", items[i]._id, { order: i });
    }
  },
});

// Saves the whole order at once (used by drag and drop).
export const reorder = mutation({
  args: { ids: v.array(v.id("gallery")) },
  handler: async (ctx, { ids }) => {
    await requireOwner(ctx);
    for (let i = 0; i < ids.length; i++) {
      await ctx.db.patch("gallery", ids[i], { order: i });
    }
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
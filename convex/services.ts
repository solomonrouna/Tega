import { internalMutation, mutation, query } from "./_generated/server";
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

// ---- One-time helper: adds Tega's Christmas pricelist as services ----
// Run from the terminal: npx convex run services:seedPricelist
const lengths = [
  { label: "Short", minutes: 90, magnets: [1, 2] },
  { label: "Medium", minutes: 120, magnets: [3, 4] },
  { label: "Long", minutes: 150, magnets: [5, 6] },
  { label: "Xlong", minutes: 180, magnets: [7, 8] },
];

// Price for 1 magnet, 2 magnets ... 8 magnets.
const acrylicPrices = [8550, 9000, 9900, 10800, 11700, 12600, 13500, 14400];
const gelXPrices = [5700, 6650, 7600, 8550, 9000, 9900, 10800, 11700];

export const seedPricelist = internalMutation({
  args: {},
  handler: async (ctx) => {
    const list: { name: string; price: number; minutes: number }[] = [];

    for (const type of [
      { name: "Acrylic", prices: acrylicPrices },
      { name: "Gel X", prices: gelXPrices },
    ]) {
      for (const group of lengths) {
        for (const m of group.magnets) {
          list.push({
            name: `${type.name} ${group.label}, ${m} magnet${m === 1 ? "" : "s"}`,
            price: type.prices[m - 1],
            minutes: group.minutes,
          });
        }
      }
    }

    list.push({ name: "Toes, Gel", price: 3325, minutes: 60 });
    list.push({ name: "Toes, Acrylic", price: 5700, minutes: 60 });

    const existing = await ctx.db.query("services").collect();
    const names = new Set(existing.map((s) => s.name));

    let added = 0;
    for (const item of list) {
      if (names.has(item.name)) continue;
      await ctx.db.insert("services", item);
      added++;
    }
    return `Added ${added} services`;
  },
});
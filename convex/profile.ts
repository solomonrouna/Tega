import { mutation, query } from "./_generated/server";
import { v } from "convex/values";
import { requireOwner } from "./access";

// Anyone can read the business info (the public site needs it).
export const get = query({
  args: {},
  handler: async (ctx) => {
    const p = await ctx.db.query("profile").first();
    if (!p) return null;
    return {
      ...p,
      profileImageUrl: p.profileImage
        ? await ctx.storage.getUrl(p.profileImage)
        : null,
      coverImageUrl: p.coverImage
        ? await ctx.storage.getUrl(p.coverImage)
        : null,
    };
  },
});

// Only the owner can get a place to upload a photo.
export const generateUploadUrl = mutation({
  args: {},
  handler: async (ctx) => {
    await requireOwner(ctx);
    return await ctx.storage.generateUploadUrl();
  },
});

// Only the owner can save changes.
export const save = mutation({
  args: {
    name: v.string(),
    description: v.string(),
    phone: v.string(),
    whatsapp: v.string(),
    instagram: v.string(),
    profileImage: v.optional(v.id("_storage")),
    coverImage: v.optional(v.id("_storage")),
  },
  handler: async (ctx, args) => {
    await requireOwner(ctx);
    const existing = await ctx.db.query("profile").first();
    if (existing) {
      await ctx.db.patch("profile", existing._id, args);
    } else {
      await ctx.db.insert("profile", args);
    }
  },
});
import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  users: defineTable({
    role: v.optional(v.union(v.literal("owner"), v.literal("partner"))),
  }),
  profile: defineTable({
    name: v.string(),
    description: v.string(),
    phone: v.string(),
    whatsapp: v.string(),
    instagram: v.string(),
    profileImage: v.optional(v.id("_storage")),
    coverImage: v.optional(v.id("_storage")),
  }),
  hours: defineTable({
    open: v.string(),
    close: v.string(),
    closedDays: v.array(v.number()),
  }),
  services: defineTable({
    name: v.string(),
    price: v.number(),
    minutes: v.number(),
    image: v.optional(v.id("_storage")),
  }),
  gallery: defineTable({
    image: v.id("_storage"),
    caption: v.optional(v.string()),
    order: v.optional(v.number()),
  }),
  bookings: defineTable({
    customerName: v.string(),
    whatsapp: v.string(),
    serviceId: v.id("services"),
    date: v.string(),
    time: v.string(),
    status: v.union(
      v.literal("pending"),
      v.literal("confirmed"),
      v.literal("done"),
      v.literal("cancelled")
    ),
    seen: v.boolean(),
  }).index("by_date_time", ["date", "time"]),
  blockedTimes: defineTable({
    date: v.string(),
    time: v.optional(v.string()),
  }).index("by_date", ["date"]),
  memories: defineTable({
    title: v.string(),
    note: v.optional(v.string()),
    image: v.optional(v.id("_storage")),
    specialDate: v.optional(v.string()),
    author: v.string(),
  }),
});
import { internalMutation } from "./_generated/server";
import { v } from "convex/values";

export const createUser = internalMutation({
  args: {
    method: v.object({
      name: v.literal("usernamePassword"),
      profile: v.object({}),
    }),
  },
  returns: v.id("users"),
  handler: async (ctx) => {
    if (process.env.ALLOW_SIGNUP !== "true") {
      throw new Error("Sign-up closed");
    }
    return await ctx.db.insert("users", { role: "owner" });
  },
});
import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  users: defineTable({
    email: v.string(),
    name: v.optional(v.string()),
    createdAt: v.number(),
  }).index("by_email", ["email"]),

  searches: defineTable({
    userId: v.id("users"),
    username: v.string(),
    platforms: v.array(v.string()),
    results: v.array(
      v.object({
        platform: v.string(),
        available: v.boolean(),
        status: v.string(),
        url: v.string(),
      }),
    ),
    suggestions: v.optional(v.array(v.string())),
    createdAt: v.number(),
  }).index("by_user", ["userId"]),

  cache: defineTable({
    platform: v.string(),
    username: v.string(),
    available: v.boolean(),
    status: v.string(),
    checkedAt: v.number(),
  }).index("by_lookup", ["platform", "username"]),
});

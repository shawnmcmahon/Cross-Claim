import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

export const saveSearch = mutation({
  args: {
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
  },
  handler: async (ctx, args) => {
    return ctx.db.insert("searches", {
      userId: args.userId,
      username: args.username,
      platforms: args.platforms,
      results: args.results,
      suggestions: args.suggestions,
      createdAt: Date.now(),
    });
  },
});

export const getRecentByUser = query({
  args: { userId: v.id("users"), limit: v.optional(v.number()) },
  handler: async (ctx, args) => {
    const max = Math.min(args.limit ?? 10, 50);
    return ctx.db
      .query("searches")
      .withIndex("by_user", (q) => q.eq("userId", args.userId))
      .order("desc")
      .take(max);
  },
});

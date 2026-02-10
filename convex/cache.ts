import { mutation, query } from "./_generated/server";
import { v } from "convex/values";

const CACHE_WINDOW_MS = 24 * 60 * 60 * 1000;

export const getCacheEntry = query({
  args: {
    platform: v.string(),
    username: v.string(),
  },
  handler: async (ctx, args) => {
    const entry = await ctx.db
      .query("cache")
      .withIndex("by_lookup", (q) => q.eq("platform", args.platform).eq("username", args.username))
      .first();

    if (!entry) return null;
    if (Date.now() - entry.checkedAt > CACHE_WINDOW_MS) return null;
    return entry;
  },
});

export const upsertCacheEntry = mutation({
  args: {
    platform: v.string(),
    username: v.string(),
    available: v.boolean(),
    status: v.string(),
  },
  handler: async (ctx, args) => {
    const existing = await ctx.db
      .query("cache")
      .withIndex("by_lookup", (q) => q.eq("platform", args.platform).eq("username", args.username))
      .first();

    if (existing) {
      await ctx.db.patch(existing._id, {
        available: args.available,
        status: args.status,
        checkedAt: Date.now(),
      });
      return existing._id;
    }

    return ctx.db.insert("cache", {
      platform: args.platform,
      username: args.username,
      available: args.available,
      status: args.status,
      checkedAt: Date.now(),
    });
  },
});

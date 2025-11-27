import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

// Get current user - creates user if doesn't exist
export const getCurrentUser = query({
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return null;

    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", identity.subject))
      .unique();

    return user;
  },
});

// Sync user from Clerk - called automatically on sign-in/sign-up
export const syncUser = mutation({
  args: {
    clerkId: v.string(),
    email: v.string(),
    name: v.optional(v.string()),
    imageUrl: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");

    const existingUser = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", args.clerkId))
      .unique();

    if (existingUser) {
      await ctx.db.patch(existingUser._id, {
        email: args.email,
        name: args.name || existingUser.name,
        imageUrl: args.imageUrl || existingUser.imageUrl,
      });
      return existingUser._id;
    }

    return await ctx.db.insert("users", {
      clerkId: args.clerkId,
      email: args.email,
      name: args.name,
      imageUrl: args.imageUrl,
      createdAt: Date.now(),
    });
  },
});

// Create or update user (manual version)
export const upsertUser = mutation({
  args: {
    clerkId: v.string(),
    email: v.string(),
    name: v.optional(v.string()),
    imageUrl: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const existingUser = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", args.clerkId))
      .unique();

    if (existingUser) {
      await ctx.db.patch(existingUser._id, {
        email: args.email,
        name: args.name,
        imageUrl: args.imageUrl,
      });
      return existingUser._id;
    }

    return await ctx.db.insert("users", {
      ...args,
      createdAt: Date.now(),
    });
  },
});

// Update user profile
export const updateProfile = mutation({
  args: {
    name: v.optional(v.string()),
    imageUrl: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");

    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", identity.subject))
      .unique();

    if (!user) throw new Error("User not found");

    await ctx.db.patch(user._id, args);
    return user._id;
  },
});

// Get user statistics
export const getUserStats = query({
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return null;

    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", identity.subject))
      .unique();

    if (!user) return null;

    // Get resume count
    const resumes = await ctx.db
      .query("resumes")
      .withIndex("by_user", (q) => q.eq("userId", user._id))
      .collect();

    // Get cover letters count
    const coverLetters = await ctx.db
      .query("coverLetters")
      .withIndex("by_user", (q) => q.eq("userId", user._id))
      .collect();

    // Get AI generations for usage tracking
    const aiGenerations = await ctx.db
      .query("aiGenerations")
      .withIndex("by_user", (q) => q.eq("userId", user._id))
      .collect();

    // Calculate stats
    const totalTokensUsed = aiGenerations.reduce((sum, gen) => sum + (gen.tokensUsed || 0), 0);
    const totalCost = aiGenerations.reduce((sum, gen) => sum + (gen.cost || 0), 0);

    // Count by type
    const resumeGenerations = aiGenerations.filter(gen => gen.type === "resume").length;
    const coverLetterGenerations = aiGenerations.filter(gen => gen.type === "cover_letter").length;
    const atsOptimizations = aiGenerations.filter(gen => gen.type === "ats_optimization").length;

    return {
      user,
      stats: {
        resumesCount: resumes.length,
        coverLettersCount: coverLetters.length,
        totalGenerations: aiGenerations.length,
        resumeGenerations,
        coverLetterGenerations,
        atsOptimizations,
        totalTokensUsed,
        totalCost: parseFloat(totalCost.toFixed(6)),
      },
    };
  },
});

// Get AI usage history
export const getAIUsageHistory = query({
  args: {
    limit: v.optional(v.number()),
    type: v.optional(v.union(v.literal("resume"), v.literal("cover_letter"), v.literal("ats_optimization"))),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return [];

    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", identity.subject))
      .unique();

    if (!user) return [];

    let query = ctx.db
      .query("aiGenerations")
      .withIndex("by_user", (q) => q.eq("userId", user._id));

    // Filter by type if specified
    if (args.type) {
      // Note: This would require a composite index, for now we'll filter in memory
      const all = await query.collect();
      const filtered = all.filter(gen => gen.type === args.type);
      return filtered
        .sort((a, b) => b.createdAt - a.createdAt)
        .slice(0, args.limit || 50);
    }

    const results = await query.collect();
    return results
      .sort((a, b) => b.createdAt - a.createdAt)
      .slice(0, args.limit || 50);
  },
});
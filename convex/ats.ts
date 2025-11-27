import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

// Get ATS scores for a resume
export const getATSScores = query({
  args: { resumeId: v.id("resumes") },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return [];

    const resume = await ctx.db.get(args.resumeId);
    if (!resume) return [];

    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", identity.subject))
      .unique();

    if (!user || resume.userId !== user._id) return [];

    const atsScores = await ctx.db
      .query("atsScores")
      .withIndex("by_resume", (q) => q.eq("resumeId", args.resumeId))
      .collect();

    return atsScores.sort((a, b) => b.createdAt - a.createdAt);
  },
});

// Save ATS score
export const saveATSScore = mutation({
  args: {
    resumeId: v.id("resumes"),
    jobDescription: v.string(),
    score: v.number(),
    suggestions: v.array(v.string()),
    keywords: v.array(v.string()),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");

    const resume = await ctx.db.get(args.resumeId);
    if (!resume) throw new Error("Resume not found");

    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", identity.subject))
      .unique();

    if (!user || resume.userId !== user._id) {
      throw new Error("Not authorized");
    }

    return await ctx.db.insert("atsScores", {
      userId: user._id,
      resumeId: args.resumeId,
      jobDescription: args.jobDescription,
      score: args.score,
      suggestions: args.suggestions,
      keywords: args.keywords,
      createdAt: Date.now(),
    });
  },
});

// Get latest ATS score for a resume
export const getLatestATSScore = query({
  args: { resumeId: v.id("resumes") },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return null;

    const resume = await ctx.db.get(args.resumeId);
    if (!resume) return null;

    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", identity.subject))
      .unique();

    if (!user || resume.userId !== user._id) return null;

    const atsScores = await ctx.db
      .query("atsScores")
      .withIndex("by_resume", (q) => q.eq("resumeId", args.resumeId))
      .collect();

    if (atsScores.length === 0) return null;

    return atsScores.sort((a, b) => b.createdAt - a.createdAt)[0];
  },
});

// Delete ATS score
export const deleteATSScore = mutation({
  args: { atsScoreId: v.id("atsScores") },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");

    const atsScore = await ctx.db.get(args.atsScoreId);
    if (!atsScore) throw new Error("ATS score not found");

    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", identity.subject))
      .unique();

    if (!user || atsScore.userId !== user._id) {
      throw new Error("Not authorized");
    }

    await ctx.db.delete(args.atsScoreId);
  },
});
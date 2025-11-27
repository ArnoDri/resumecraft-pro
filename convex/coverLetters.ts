import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

// Get user's cover letters
export const getUserCoverLetters = query({
  args: {
    resumeId: v.optional(v.id("resumes")),
    status: v.optional(v.union(v.literal("draft"), v.literal("published"), v.literal("archived"))),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return [];

    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", identity.subject))
      .unique();

    if (!user) return [];

    let coverLettersQuery = ctx.db
      .query("coverLetters")
      .withIndex("by_user", (q) => q.eq("userId", user._id));

    let coverLetters = await coverLettersQuery.collect();

    if (args.resumeId) {
      coverLetters = coverLetters.filter(cl => cl.resumeId === args.resumeId);
    }

    if (args.status) {
      coverLetters = coverLetters.filter(cl => cl.status === args.status);
    }

    return coverLetters.sort((a, b) => b.updatedAt - a.updatedAt);
  },
});

// Get single cover letter
export const getCoverLetter = query({
  args: { coverLetterId: v.id("coverLetters") },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return null;

    const coverLetter = await ctx.db.get(args.coverLetterId);
    if (!coverLetter) return null;

    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", identity.subject))
      .unique();

    if (!user || coverLetter.userId !== user._id) return null;

    return coverLetter;
  },
});

// Create cover letter
export const createCoverLetter = mutation({
  args: {
    resumeId: v.optional(v.id("resumes")),
    title: v.string(),
    targetCompany: v.string(),
    targetPosition: v.string(),
    content: v.optional(v.string()),
    template: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");

    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", identity.subject))
      .unique();

    if (!user) throw new Error("User not found");

    // Verify resume ownership if provided
    if (args.resumeId) {
      const resume = await ctx.db.get(args.resumeId);
      if (!resume || resume.userId !== user._id) {
        throw new Error("Not authorized to create cover letter for this resume");
      }
    }

    const now = Date.now();
    return await ctx.db.insert("coverLetters", {
      userId: user._id,
      resumeId: args.resumeId,
      title: args.title,
      targetCompany: args.targetCompany,
      targetPosition: args.targetPosition,
      content: args.content || "",
      template: args.template,
      createdAt: now,
      updatedAt: now,
      status: "draft",
    });
  },
});

// Update cover letter
export const updateCoverLetter = mutation({
  args: {
    coverLetterId: v.id("coverLetters"),
    title: v.optional(v.string()),
    targetCompany: v.optional(v.string()),
    targetPosition: v.optional(v.string()),
    content: v.optional(v.string()),
    template: v.optional(v.string()),
    status: v.optional(v.union(v.literal("draft"), v.literal("published"), v.literal("archived"))),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");

    const coverLetter = await ctx.db.get(args.coverLetterId);
    if (!coverLetter) throw new Error("Cover letter not found");

    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", identity.subject))
      .unique();

    if (!user || coverLetter.userId !== user._id) {
      throw new Error("Not authorized");
    }

    const { coverLetterId, ...updates } = args;
    await ctx.db.patch(coverLetterId, {
      ...updates,
      updatedAt: Date.now(),
    });

    return coverLetterId;
  },
});

// Delete cover letter
export const deleteCoverLetter = mutation({
  args: { coverLetterId: v.id("coverLetters") },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");

    const coverLetter = await ctx.db.get(args.coverLetterId);
    if (!coverLetter) throw new Error("Cover letter not found");

    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", identity.subject))
      .unique();

    if (!user || coverLetter.userId !== user._id) {
      throw new Error("Not authorized");
    }

    await ctx.db.delete(args.coverLetterId);
  },
});
import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

// Generate upload URL
export const generateUploadUrl = mutation({
  handler: async (ctx) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");

    return await ctx.storage.generateUploadUrl();
  },
});

// Save file metadata after upload
export const saveFile = mutation({
  args: {
    storageId: v.id("_storage"),
    filename: v.string(),
    mimeType: v.string(),
    size: v.number(),
    type: v.union(v.literal("pdf_export"), v.literal("profile_image"), v.literal("company_logo")),
    resumeId: v.optional(v.id("resumes")),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");

    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", identity.subject))
      .unique();

    if (!user) throw new Error("User not found");

    // If this is a resume file, verify ownership
    if (args.resumeId) {
      const resume = await ctx.db.get(args.resumeId);
      if (!resume || resume.userId !== user._id) {
        throw new Error("Not authorized to upload files for this resume");
      }
    }

    return await ctx.db.insert("files", {
      userId: user._id,
      resumeId: args.resumeId,
      storageId: args.storageId,
      filename: args.filename,
      mimeType: args.mimeType,
      size: args.size,
      type: args.type,
      createdAt: Date.now(),
    });
  },
});

// Get file URL
export const getFileUrl = query({
  args: { storageId: v.id("_storage") },
  handler: async (ctx, args) => {
    return await ctx.storage.getUrl(args.storageId);
  },
});

// Get user's files
export const getUserFiles = query({
  args: {
    resumeId: v.optional(v.id("resumes")),
    type: v.optional(v.union(v.literal("pdf_export"), v.literal("profile_image"), v.literal("company_logo")))
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return [];

    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", identity.subject))
      .unique();

    if (!user) return [];

    let filesQuery = ctx.db
      .query("files")
      .withIndex("by_user", (q) => q.eq("userId", user._id));

    if (args.resumeId) {
      filesQuery = ctx.db
        .query("files")
        .withIndex("by_resume", (q) => q.eq("resumeId", args.resumeId));
    }

    let files = await filesQuery.collect();

    if (args.type) {
      files = files.filter(file => file.type === args.type);
    }

    return files.sort((a, b) => b.createdAt - a.createdAt);
  },
});

// Delete file
export const deleteFile = mutation({
  args: { fileId: v.id("files") },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");

    const file = await ctx.db.get(args.fileId);
    if (!file) throw new Error("File not found");

    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", identity.subject))
      .unique();

    if (!user || file.userId !== user._id) {
      throw new Error("Not authorized");
    }

    // Delete from storage
    await ctx.storage.delete(file.storageId);
    // Delete metadata
    await ctx.db.delete(args.fileId);
  },
});

// Get recent PDF exports for a user
export const getRecentPDFExports = query({
  args: { limit: v.optional(v.number()) },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) return [];

    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", identity.subject))
      .unique();

    if (!user) return [];

    const limit = args.limit || 10;

    const files = await ctx.db
      .query("files")
      .withIndex("by_user", (q) => q.eq("userId", user._id))
      .filter((q) => q.eq(q.field("type"), "pdf_export"))
      .take(limit);

    return files.sort((a, b) => b.createdAt - a.createdAt);
  },
});
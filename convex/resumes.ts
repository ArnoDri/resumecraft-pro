import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

// Get user's resumes
export const getUserResumes = query({
  args: {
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

    let resumesQuery = ctx.db
      .query("resumes")
      .withIndex("by_user", (q) => q.eq("userId", user._id));

    const resumes = await resumesQuery.collect();

    if (args.status) {
      return resumes.filter((r) => r.status === args.status);
    }

    return resumes.sort((a, b) => b.updatedAt - a.updatedAt);
  },
});

// Get single resume
export const getResume = query({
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

    return resume;
  },
});

// Create resume
export const createResume = mutation({
  args: {
    title: v.string(),
    personalInfo: v.optional(v.object({
      fullName: v.string(),
      email: v.string(),
      phone: v.string(),
      location: v.string(),
      linkedin: v.optional(v.string()),
      website: v.optional(v.string()),
    })),
    summary: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");

    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", identity.subject))
      .unique();

    if (!user) throw new Error("User not found");

    const now = Date.now();
    return await ctx.db.insert("resumes", {
      userId: user._id,
      title: args.title,
      personalInfo: args.personalInfo,
      experience: [],
      education: [],
      skills: [],
      projects: [],
      summary: args.summary,
      createdAt: now,
      updatedAt: now,
      status: "draft",
    });
  },
});

// Update resume
export const updateResume = mutation({
  args: {
    resumeId: v.id("resumes"),
    title: v.optional(v.string()),
    personalInfo: v.optional(v.object({
      fullName: v.string(),
      email: v.string(),
      phone: v.string(),
      location: v.string(),
      linkedin: v.optional(v.string()),
      website: v.optional(v.string()),
    })),
    experience: v.optional(v.array(v.object({
      company: v.string(),
      position: v.string(),
      startDate: v.string(),
      endDate: v.optional(v.string()),
      current: v.boolean(),
      description: v.string(),
      achievements: v.array(v.string()),
    }))),
    education: v.optional(v.array(v.object({
      institution: v.string(),
      degree: v.string(),
      field: v.string(),
      startDate: v.string(),
      endDate: v.string(),
      gpa: v.optional(v.number()),
    }))),
    skills: v.optional(v.array(v.object({
      category: v.string(),
      skills: v.array(v.string()),
    }))),
    projects: v.optional(v.array(v.object({
      name: v.string(),
      description: v.string(),
      technologies: v.array(v.string()),
      url: v.optional(v.string()),
      github: v.optional(v.string()),
    }))),
    summary: v.optional(v.string()),
    status: v.optional(v.union(v.literal("draft"), v.literal("published"), v.literal("archived"))),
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

    const { resumeId, ...updates } = args;
    await ctx.db.patch(resumeId, {
      ...updates,
      updatedAt: Date.now(),
    });

    return resumeId;
  },
});

// Delete resume
export const deleteResume = mutation({
  args: { resumeId: v.id("resumes") },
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

    await ctx.db.delete(args.resumeId);
  },
});

// Add experience to resume
export const addExperience = mutation({
  args: {
    resumeId: v.id("resumes"),
    experience: v.object({
      company: v.string(),
      position: v.string(),
      startDate: v.string(),
      endDate: v.optional(v.string()),
      current: v.boolean(),
      description: v.string(),
      achievements: v.array(v.string()),
    }),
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

    const updatedExperience = [...resume.experience, args.experience];
    await ctx.db.patch(args.resumeId, {
      experience: updatedExperience,
      updatedAt: Date.now(),
    });

    return args.resumeId;
  },
});

// Update experience in resume
export const updateExperience = mutation({
  args: {
    resumeId: v.id("resumes"),
    experienceIndex: v.number(),
    experience: v.object({
      company: v.string(),
      position: v.string(),
      startDate: v.string(),
      endDate: v.optional(v.string()),
      current: v.boolean(),
      description: v.string(),
      achievements: v.array(v.string()),
    }),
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

    if (args.experienceIndex < 0 || args.experienceIndex >= resume.experience.length) {
      throw new Error("Invalid experience index");
    }

    const updatedExperience = [...resume.experience];
    updatedExperience[args.experienceIndex] = args.experience;

    await ctx.db.patch(args.resumeId, {
      experience: updatedExperience,
      updatedAt: Date.now(),
    });

    return args.resumeId;
  },
});

// Remove experience from resume
export const removeExperience = mutation({
  args: {
    resumeId: v.id("resumes"),
    experienceIndex: v.number(),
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

    if (args.experienceIndex < 0 || args.experienceIndex >= resume.experience.length) {
      throw new Error("Invalid experience index");
    }

    const updatedExperience = resume.experience.filter((_, index) => index !== args.experienceIndex);

    await ctx.db.patch(args.resumeId, {
      experience: updatedExperience,
      updatedAt: Date.now(),
    });

    return args.resumeId;
  },
});

// Duplicate resume
export const duplicateResume = mutation({
  args: {
    resumeId: v.id("resumes"),
    newTitle: v.string(),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");

    const originalResume = await ctx.db.get(args.resumeId);
    if (!originalResume) throw new Error("Resume not found");

    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", identity.subject))
      .unique();

    if (!user || originalResume.userId !== user._id) {
      throw new Error("Not authorized");
    }

    const now = Date.now();
    return await ctx.db.insert("resumes", {
      userId: user._id,
      title: args.newTitle,
      personalInfo: originalResume.personalInfo,
      experience: originalResume.experience,
      education: originalResume.education,
      skills: originalResume.skills,
      projects: originalResume.projects,
      summary: originalResume.summary,
      createdAt: now,
      updatedAt: now,
      status: "draft", // Always start as draft
    });
  },
});

// Get resume templates
export const getResumeTemplates = query({
  handler: async (ctx) => {
    const templates = await ctx.db
      .query("templates")
      .withIndex("by_category", (q) => q.eq("category", "resume"))
      .collect();

    return templates.sort((a, b) => b.uses - a.uses);
  },
});
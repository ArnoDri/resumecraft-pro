import { defineSchema, defineTable } from "convex/server";
import { v } from "convex/values";

export default defineSchema({
  // Users table (synced with Clerk)
  users: defineTable({
    clerkId: v.string(),
    email: v.string(),
    name: v.optional(v.string()),
    imageUrl: v.optional(v.string()),
    createdAt: v.number(),
  })
    .index("by_clerk_id", ["clerkId"])
    .index("by_email", ["email"]),

  // Resumes table
  resumes: defineTable({
    userId: v.id("users"),
    title: v.string(),
    personalInfo: v.optional(v.object({
      fullName: v.string(),
      email: v.string(),
      phone: v.string(),
      location: v.string(),
      linkedin: v.optional(v.string()),
      website: v.optional(v.string()),
    })),
    experience: v.array(v.object({
      company: v.string(),
      position: v.string(),
      startDate: v.string(),
      endDate: v.optional(v.string()),
      current: v.boolean(),
      description: v.string(),
      achievements: v.array(v.string()),
    })),
    education: v.array(v.object({
      institution: v.string(),
      degree: v.string(),
      field: v.string(),
      startDate: v.string(),
      endDate: v.string(),
      gpa: v.optional(v.number()),
    })),
    skills: v.array(v.object({
      category: v.string(),
      skills: v.array(v.string()),
    })),
    projects: v.array(v.object({
      name: v.string(),
      description: v.string(),
      technologies: v.array(v.string()),
      url: v.optional(v.string()),
      github: v.optional(v.string()),
    })),
    summary: v.optional(v.string()),
    createdAt: v.number(),
    updatedAt: v.number(),
    status: v.union(v.literal("draft"), v.literal("published"), v.literal("archived")),
  })
    .index("by_user", ["userId"])
    .index("by_user_and_status", ["userId", "status"]),

  // Cover letters table
  coverLetters: defineTable({
    userId: v.id("users"),
    resumeId: v.optional(v.id("resumes")),
    title: v.string(),
    targetCompany: v.string(),
    targetPosition: v.string(),
    content: v.string(),
    template: v.optional(v.string()),
    createdAt: v.number(),
    updatedAt: v.number(),
    status: v.union(v.literal("draft"), v.literal("published"), v.literal("archived")),
  })
    .index("by_user", ["userId"])
    .index("by_resume", ["resumeId"]),

  // ATS scoring and optimization
  atsScores: defineTable({
    userId: v.id("users"),
    resumeId: v.id("resumes"),
    jobDescription: v.string(),
    score: v.number(),
    suggestions: v.array(v.string()),
    keywords: v.array(v.string()),
    createdAt: v.number(),
  })
    .index("by_resume", ["resumeId"])
    .index("by_user", ["userId"]),

  // AI Generations (track AI usage for billing/analytics)
  aiGenerations: defineTable({
    userId: v.id("users"),
    resumeId: v.optional(v.id("resumes")),
    coverLetterId: v.optional(v.id("coverLetters")),
    type: v.union(v.literal("resume"), v.literal("cover_letter"), v.literal("ats_optimization")),
    prompt: v.string(),
    response: v.string(),
    model: v.string(),
    tokensUsed: v.optional(v.number()),
    cost: v.optional(v.number()),
    createdAt: v.number(),
  })
    .index("by_user", ["userId"])
    .index("by_resume", ["resumeId"])
    .index("by_cover_letter", ["coverLetterId"])
    .index("by_date", ["createdAt"]),

  // Templates
  templates: defineTable({
    name: v.string(),
    category: v.union(v.literal("resume"), v.literal("cover_letter")),
    description: v.string(),
    content: v.string(),
    isPremium: v.boolean(),
    uses: v.number(),
    rating: v.optional(v.number()),
    createdAt: v.number(),
  })
    .index("by_category", ["category"])
    .index("by_premium", ["isPremium"]),

  // File uploads (for PDFs, images, etc.)
  files: defineTable({
    userId: v.id("users"),
    resumeId: v.optional(v.id("resumes")),
    storageId: v.id("_storage"),
    filename: v.string(),
    mimeType: v.string(),
    size: v.number(),
    type: v.union(v.literal("pdf_export"), v.literal("profile_image"), v.literal("company_logo")),
    createdAt: v.number(),
  })
    .index("by_user", ["userId"])
    .index("by_resume", ["resumeId"]),
});
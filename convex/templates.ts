import { v } from "convex/values";
import { mutation, query } from "./_generated/server";

// Get all templates
export const getTemplates = query({
  args: {
    category: v.optional(v.union(v.literal("resume"), v.literal("cover_letter"))),
    isPremium: v.optional(v.boolean()),
  },
  handler: async (ctx, args) => {
    let query = ctx.db.query("templates");

    if (args.category) {
      query = query.withIndex("by_category", (q) => q.eq("category", args.category));
    }

    if (args.isPremium !== undefined) {
      query = query.withIndex("by_premium", (q) => q.eq("isPremium", args.isPremium));
    }

    const templates = await query.collect();
    return templates.sort((a, b) => b.uses - a.uses); // Most used first
  },
});

// Get single template
export const getTemplate = query({
  args: { templateId: v.id("templates") },
  handler: async (ctx, args) => {
    return await ctx.db.get(args.templateId);
  },
});

// Create new template (admin only)
export const createTemplate = mutation({
  args: {
    name: v.string(),
    category: v.union(v.literal("resume"), v.literal("cover_letter")),
    description: v.string(),
    content: v.string(),
    isPremium: v.boolean(),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");

    // TODO: Add admin check here
    // For now, allow any authenticated user to create templates

    return await ctx.db.insert("templates", {
      name: args.name,
      category: args.category,
      description: args.description,
      content: args.content,
      isPremium: args.isPremium,
      uses: 0,
      createdAt: Date.now(),
    });
  },
});

// Update template usage count
export const useTemplate = mutation({
  args: { templateId: v.id("templates") },
  handler: async (ctx, args) => {
    const template = await ctx.db.get(args.templateId);
    if (!template) throw new Error("Template not found");

    await ctx.db.patch(args.templateId, {
      uses: template.uses + 1,
    });

    return template;
  },
});

// Rate template
export const rateTemplate = mutation({
  args: {
    templateId: v.id("templates"),
    rating: v.number(), // 1-5
  },
  handler: async (ctx, args) => {
    if (args.rating < 1 || args.rating > 5) {
      throw new Error("Rating must be between 1 and 5");
    }

    const template = await ctx.db.get(args.templateId);
    if (!template) throw new Error("Template not found");

    // Simple average rating calculation
    // In production, you'd want to store individual ratings and calculate average
    const currentRating = template.rating || 0;
    const newRating = ((currentRating + args.rating) / 2).toFixed(1);

    await ctx.db.patch(args.templateId, {
      rating: parseFloat(newRating),
    });

    return parseFloat(newRating);
  },
});

// Get featured templates
export const getFeaturedTemplates = query({
  args: {
    category: v.optional(v.union(v.literal("resume"), v.literal("cover_letter"))),
    limit: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    let query = ctx.db.query("templates");

    if (args.category) {
      query = query.withIndex("by_category", (q) => q.eq("category", args.category));
    }

    const templates = await query.collect();

    // Sort by rating and usage
    const featured = templates
      .filter(t => t.rating && t.rating >= 4.0) // Only highly rated templates
      .sort((a, b) => {
        const scoreA = (a.rating || 0) * 10 + a.uses;
        const scoreB = (b.rating || 0) * 10 + b.uses;
        return scoreB - scoreA;
      })
      .slice(0, args.limit || 6);

    return featured;
  },
});

// Search templates
export const searchTemplates = query({
  args: {
    query: v.string(),
    category: v.optional(v.union(v.literal("resume"), v.literal("cover_letter"))),
  },
  handler: async (ctx, args) => {
    const searchTerms = args.query.toLowerCase().split(' ').filter(term => term.length > 2);

    let templates = await ctx.db.query("templates").collect();

    if (args.category) {
      templates = templates.filter(t => t.category === args.category);
    }

    // Simple search implementation
    const results = templates
      .filter(template => {
        const searchText = `${template.name} ${template.description}`.toLowerCase();
        return searchTerms.some(term => searchText.includes(term));
      })
      .sort((a, b) => b.uses - a.uses);

    return results;
  },
});
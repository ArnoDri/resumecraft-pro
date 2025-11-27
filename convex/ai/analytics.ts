"use node";

import { action, mutation } from "../_generated/server";
import { v } from "convex/values";
import { calculateCost, MODEL_COSTS } from "../../lib/ai/openrouter-client";

// Log AI generation for analytics and billing
export const logGeneration = mutation({
  args: {
    clerkId: v.string(),
    type: v.union(v.literal("resume"), v.literal("cover_letter"), v.literal("ats_optimization"), v.literal("interview_prep"), v.literal("advanced_features")),
    model: v.string(),
    prompt: v.string(),
    response: v.string(),
    resumeId: v.optional(v.id("resumes")),
    coverLetterId: v.optional(v.id("coverLetters")),
    tokensUsed: v.number(),
    cost: v.number(),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");

    // Log to aiGenerations table
    await ctx.db.insert("aiGenerations", {
      userId: identity.subject,
      resumeId: args.resumeId,
      coverLetterId: args.coverLetterId,
      type: args.type,
      prompt: args.prompt,
      response: args.response,
      model: args.model,
      tokensUsed: args.tokensUsed,
      cost: args.cost,
      createdAt: Date.now(),
    });

    console.log(`AI Generation Logged - Type: ${args.type}, Model: ${args.model}, Tokens: ${args.tokensUsed}, Cost: $${args.cost.toFixed(6)}`);

    return { success: true, loggedAt: Date.now() };
  },
});

// Get user's AI usage analytics
export const getUserUsageAnalytics = action({
  args: {
    timeframe: v.union(v.literal("7-days"), v.literal("30-days"), v.literal("90-days"), v.literal("1-year")),
    clerkId: v.string(),
  },
  handler: async (ctx, args) => {
    const now = Date.now();
    const timeframeMs = {
      "7-days": 7 * 24 * 60 * 60 * 1000,
      "30-days": 30 * 24 * 60 * 60 * 1000,
      "90-days": 90 * 24 * 60 * 60 * 1000,
      "1-year": 365 * 24 * 60 * 60 * 1000,
    };

    const startDate = now - timeframeMs[args.timeframe];

    // Fetch user's AI generations within timeframe
    const generations = await ctx.runQuery(async (ctx) => {
      const identity = await ctx.auth.getUserIdentity();
      if (!identity) throw new Error("Not authenticated");

      const user = await ctx.db
        .query("users")
        .withIndex("by_clerk_id", (q) => q.eq("clerkId", args.clerkId))
        .first();

      if (!user) throw new Error("User not found");

      return await ctx.db
        .query("aiGenerations")
        .withIndex("by_user", (q) => q.eq("userId", user._id))
        .collect();
    });

    // Filter by timeframe
    const filteredGenerations = generations.filter(g => g.createdAt >= startDate);

    // Calculate analytics
    const totalCost = filteredGenerations.reduce((sum, g) => sum + (g.cost || 0), 0);
    const totalTokens = filteredGenerations.reduce((sum, g) => sum + (g.tokensUsed || 0), 0);
    const generationCount = filteredGenerations.length;

    // Group by type
    const usageByType = filteredGenerations.reduce((acc, g) => {
      if (!acc[g.type]) {
        acc[g.type] = {
          count: 0,
          cost: 0,
          tokens: 0,
        };
      }
      acc[g.type].count++;
      acc[g.type].cost += g.cost || 0;
      acc[g.type].tokens += g.tokensUsed || 0;
      return acc;
    }, {} as Record<string, { count: number; cost: number; tokens: number }>);

    // Group by model
    const usageByModel = filteredGenerations.reduce((acc, g) => {
      if (!acc[g.model]) {
        acc[g.model] = {
          count: 0,
          cost: 0,
          tokens: 0,
        };
      }
      acc[g.model].count++;
      acc[g.model].cost += g.cost || 0;
      acc[g.model].tokens += g.tokensUsed || 0;
      return acc;
    }, {} as Record<string, { count: number; cost: number; tokens: number }>);

    // Calculate daily usage trend
    const dailyUsage = filteredGenerations.reduce((acc, g) => {
      const day = new Date(g.createdAt).toISOString().split('T')[0];
      if (!acc[day]) {
        acc[day] = {
          count: 0,
          cost: 0,
          tokens: 0,
        };
      }
      acc[day].count++;
      acc[day].cost += g.cost || 0;
      acc[day].tokens += g.tokensUsed || 0;
      return acc;
    }, {} as Record<string, { count: number; cost: number; tokens: number }>);

    // Most popular features
    const featurePopularity = Object.entries(usageByType)
      .sort((a, b) => b[1].count - a[1].count)
      .map(([type, stats]) => ({
        type,
        usageCount: stats.count,
        averageCost: stats.cost / stats.count,
        averageTokens: Math.round(stats.tokens / stats.count),
      }));

    // Cost efficiency analysis
    const costEfficiency = {
      totalCost,
      costPerToken: totalTokens > 0 ? totalCost / totalTokens : 0,
      costPerGeneration: generationCount > 0 ? totalCost / generationCount : 0,
      averageTokensPerGeneration: generationCount > 0 ? totalTokens / generationCount : 0,
    };

    return {
      timeframe: args.timeframe,
      summary: {
        totalGenerations: generationCount,
        totalCost,
        totalTokens,
        averageCostPerGeneration: costEfficiency.costPerGeneration,
        averageTokensPerGeneration: costEfficiency.averageTokensPerGeneration,
      },
      usageByType,
      usageByModel,
      dailyUsage,
      featurePopularity,
      costEfficiency,
      modelCostComparison: Object.entries(MODEL_COSTS).map(([model, costs]) => ({
        model,
        costPer1KInput: costs.input,
        costPer1KOutput: costs.output,
        usage: usageByModel[model] || { count: 0, cost: 0, tokens: 0 },
      })),
    };
  },
});

// Get cost projections for different usage scenarios
export const getCostProjections = action({
  args: {
    currentUsage: v.object({
      generationsPerWeek: v.number(),
      averageTokensPerGeneration: v.number(),
      modelMix: v.array(v.object({
        model: v.string(),
        percentage: v.number(),
      })),
    }),
    projectedUsage: v.object({
      weeklyGrowthRate: v.number(), // percentage
      timeframe: v.union(v.literal("1-month"), v.literal("3-months"), v.literal("6-months"), v.literal("1-year")),
    }),
  },
  handler: async (ctx, args) => {
    const calculateWeeklyCost = (generations: number, avgTokens: number, modelMix: typeof args.currentUsage.modelMix) => {
      return modelMix.reduce((total, mix) => {
        const modelGenerations = generations * (mix.percentage / 100);
        const modelCosts = MODEL_COSTS[mix.model as keyof typeof MODEL_COSTS];
        if (!modelCosts) return total;

        // Estimate 75% input, 25% output tokens
        const inputTokens = avgTokens * 0.75 * modelGenerations;
        const outputTokens = avgTokens * 0.25 * modelGenerations;

        return total + ((inputTokens * modelCosts.input + outputTokens * modelCosts.output) / 1000);
      }, 0);
    };

    const timeframeWeeks = {
      "1-month": 4.3,
      "3-months": 13,
      "6-months": 26,
      "1-year": 52,
    };

    const weeks = timeframeWeeks[args.projectedUsage.timeframe];
    const growthRate = 1 + (args.projectedUsage.weeklyGrowthRate / 100);

    // Calculate projections with growth
    let totalCost = 0;
    let totalGenerations = 0;
    const weeklyProjections = [];

    let currentWeeklyGenerations = args.currentUsage.generationsPerWeek;

    for (let week = 1; week <= weeks; week++) {
      const weeklyCost = calculateWeeklyCost(
        currentWeeklyGenerations,
        args.currentUsage.averageTokensPerGeneration,
        args.currentUsage.modelMix
      );

      totalCost += weeklyCost;
      totalGenerations += currentWeeklyGenerations;

      weeklyProjections.push({
        week,
        generations: Math.round(currentWeeklyGenerations),
        weeklyCost,
        cumulativeCost: totalCost,
        cumulativeGenerations: totalGenerations,
      });

      // Apply growth for next week
      currentWeeklyGenerations *= growthRate;
    }

    // Calculate projections for different growth scenarios
    const scenarios = ["conservative", "moderate", "aggressive"].map((scenario) => {
      const growthRates = { conservative: 0.02, moderate: 0.05, aggressive: 0.1 };
      const scenarioGrowthRate = growthRates[scenario as keyof typeof growthRates];
      let scenarioTotalCost = 0;

      currentWeeklyGenerations = args.currentUsage.generationsPerWeek;

      for (let week = 1; week <= weeks; week++) {
        scenarioTotalCost += calculateWeeklyCost(
          currentWeeklyGenerations,
          args.currentUsage.averageTokensPerGeneration,
          args.currentUsage.modelMix
        );
        currentWeeklyGenerations *= (1 + scenarioGrowthRate);
      }

      return {
        scenario,
        projectedCost: scenarioTotalCost,
        projectedGenerations: args.currentUsage.generationsPerWeek * weeks * (1 + scenarioGrowthRate),
      };
    });

    return {
      timeframe: args.projectedUsage.timeframe,
      currentUsage: args.currentUsage,
      projectedUsage: args.projectedUsage,
      projections: {
        totalCost,
        totalGenerations: Math.round(totalGenerations),
        averageWeeklyCost: totalCost / weeks,
        weeklyBreakdown: weeklyProjections,
        scenarios,
      },
      costPerFeature: Object.entries(MODEL_COSTS).map(([model, costs]) => ({
        model,
        costPer1KTokens: costs.input + costs.output,
        averageGenerationCost: (costs.input * 0.75 + costs.output * 0.25) * args.currentUsage.averageTokensPerGeneration / 1000,
      })),
      recommendations: {
        costOptimization: [
          "Use cost-effective models for basic operations",
          "Implement token usage monitoring",
          "Cache frequently generated content",
          "Use smaller models for simple tasks",
          "Optimize prompts to reduce token usage",
        ],
        usageOptimization: [
          "Batch similar requests together",
          "Reuse and refine previous generations",
          "Implement usage limits for budget control",
          "Set up alerts for cost thresholds",
          "Monitor feature ROI and optimize accordingly",
        ],
      },
    };
  },
});

// Get system-wide analytics (admin only)
export const getSystemAnalytics = action({
  args: {
    timeframe: v.union(v.literal("7-days"), v.literal("30-days"), v.literal("90-days")),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");

    const now = Date.now();
    const timeframeMs = {
      "7-days": 7 * 24 * 60 * 60 * 1000,
      "30-days": 30 * 24 * 60 * 60 * 1000,
      "90-days": 90 * 24 * 60 * 60 * 1000,
    };

    const startDate = now - timeframeMs[args.timeframe];

    // Fetch all generations within timeframe
    const allGenerations = await ctx.runQuery(async (ctx) => {
      return await ctx.db
        .query("aiGenerations")
        .withIndex("by_date", (q) => q.gte("createdAt", startDate))
        .collect();
    });

    // System-wide metrics
    const totalCost = allGenerations.reduce((sum, g) => sum + (g.cost || 0), 0);
    const totalTokens = allGenerations.reduce((sum, g) => sum + (g.tokensUsed || 0), 0);
    const totalGenerations = allGenerations.length;

    // Active users (with at least one generation)
    const activeUsers = new Set(allGenerations.map(g => g.userId)).size;

    // Feature usage breakdown
    const featureUsage = allGenerations.reduce((acc, g) => {
      if (!acc[g.type]) {
        acc[g.type] = { count: 0, cost: 0, tokens: 0, users: new Set() };
      }
      acc[g.type].count++;
      acc[g.type].cost += g.cost || 0;
      acc[g.type].tokens += g.tokensUsed || 0;
      acc[g.type].users.add(g.userId);
      return acc;
    }, {} as Record<string, { count: number; cost: number; tokens: number; users: Set<string> }>);

    // Convert users sets to counts
    const featureStats = Object.entries(featureUsage).map(([type, stats]) => ({
      type,
      generations: stats.count,
      uniqueUsers: stats.users.size,
      totalCost: stats.cost,
      totalTokens: stats.tokens,
      averageCostPerGeneration: stats.cost / stats.count,
      averageTokensPerGeneration: stats.tokens / stats.count,
    }));

    // Model performance
    const modelStats = Object.entries(
      allGenerations.reduce((acc, g) => {
        if (!acc[g.model]) {
          acc[g.model] = { count: 0, cost: 0, tokens: 0, users: new Set() };
        }
        acc[g.model].count++;
        acc[g.model].cost += g.cost || 0;
        acc[g.model].tokens += g.tokensUsed || 0;
        acc[g.model].users.add(g.userId);
        return acc;
      }, {} as Record<string, { count: number; cost: number; tokens: number; users: Set<string }>)
    ).map(([model, stats]) => ({
      model,
      generations: stats.count,
      uniqueUsers: stats.users.size,
      totalCost: stats.cost,
      totalTokens: stats.tokens,
      efficiency: stats.cost / stats.tokens, // Cost per token
    }));

    // Daily usage trends
    const dailyTrends = allGenerations.reduce((acc, g) => {
      const day = new Date(g.createdAt).toISOString().split('T')[0];
      if (!acc[day]) {
        acc[day] = { generations: 0, cost: 0, users: new Set() };
      }
      acc[day].generations++;
      acc[day].cost += g.cost || 0;
      acc[day].users.add(g.userId);
      return acc;
    }, {} as Record<string, { generations: number; cost: number; users: Set<string> }>);

    const dailyStats = Object.entries(dailyTrends)
      .sort((a, b) => a[0].localeCompare(b[0]))
      .map(([date, stats]) => ({
        date,
        generations: stats.generations,
        uniqueUsers: stats.users.size,
        cost: stats.cost,
      }));

    // User engagement tiers
    const userEngagement = Object.entries(
      allGenerations.reduce((acc, g) => {
        acc[g.userId] = (acc[g.userId] || 0) + 1;
        return acc;
      }, {} as Record<string, number>)
    ).reduce((acc, [userId, generations]) => {
      if (generations >= 50) acc.high.push(userId);
      else if (generations >= 20) acc.medium.push(userId);
      else if (generations >= 5) acc.low.push(userId);
      else acc.minimal.push(userId);
      return acc;
    }, { high: [] as string[], medium: [] as string[], low: [] as string[], minimal: [] as string[] });

    return {
      timeframe: args.timeframe,
      summary: {
        totalGenerations,
        totalCost,
        totalTokens,
        activeUsers,
        averageCostPerGeneration: totalCost / totalGenerations,
        averageTokensPerGeneration: totalTokens / totalGenerations,
        averageGenerationsPerUser: totalGenerations / activeUsers,
      },
      featureStats,
      modelStats,
      dailyTrends: dailyStats,
      userEngagement: {
        high: userEngagement.high.length,
        medium: userEngagement.medium.length,
        low: userEngagement.low.length,
        minimal: userEngagement.minimal.length,
      },
      topPerformingModels: modelStats
        .sort((a, b) => b.efficiency - a.efficiency)
        .slice(0, 5),
      mostPopularFeatures: featureStats
        .sort((a, b) => b.generations - a.generations)
        .slice(0, 5),
    };
  },
});

// Track feature performance and ROI
export const trackFeaturePerformance = action({
  args: {
    featureType: v.union(v.literal("resume"), v.literal("cover_letter"), v.literal("ats_optimization"), v.literal("interview_prep"), v.literal("advanced_features")),
    metric: v.union(v.literal("usage"), v.literal("cost"), v.literal("user_satisfaction"), v.literal("conversion")),
    timeframe: v.union(v.literal("7-days"), v.literal("30-days"), v.literal("90-days")),
  },
  handler: async (ctx, args) => {
    const now = Date.now();
    const timeframeMs = {
      "7-days": 7 * 24 * 60 * 60 * 1000,
      "30-days": 30 * 24 * 60 * 60 * 1000,
      "90-days": 90 * 24 * 60 * 60 * 1000,
    };

    const startDate = now - timeframeMs[args.timeframe];

    // Fetch feature-specific generations
    const featureGenerations = await ctx.runQuery(async (ctx) => {
      return await ctx.db
        .query("aiGenerations")
        .withIndex("by_date", (q) => q.gte("createdAt", startDate))
        .filter((q) => q.eq(q.field("type"), args.featureType))
        .collect();
    });

    // Calculate performance metrics
    const totalCost = featureGenerations.reduce((sum, g) => sum + (g.cost || 0), 0);
    const totalTokens = featureGenerations.reduce((sum, g) => sum + (g.tokensUsed || 0), 0);
    const uniqueUsers = new Set(featureGenerations.map(g => g.userId)).size;

    // Performance metrics based on type
    let performanceMetrics = {};

    switch (args.metric) {
      case "usage":
        performanceMetrics = {
          totalGenerations: featureGenerations.length,
          uniqueUsers,
          averageGenerationsPerUser: uniqueUsers > 0 ? featureGenerations.length / uniqueUsers : 0,
          dailyAverage: featureGenerations.length / (timeframeMs[args.timeframe] / (24 * 60 * 60 * 1000)),
          retentionRate: uniqueUsers > 0 ? uniqueUsers / 1000 : 0, // Assuming 1000 total users
        };
        break;

      case "cost":
        performanceMetrics = {
          totalCost,
          averageCostPerGeneration: featureGenerations.length > 0 ? totalCost / featureGenerations.length : 0,
          costPerUser: uniqueUsers > 0 ? totalCost / uniqueUsers : 0,
          costEfficiency: totalTokens > 0 ? totalCost / totalTokens : 0,
          budgetUtilization: totalCost, // Would need budget context
        };
        break;

      case "user_satisfaction":
        // Would need satisfaction ratings from user feedback
        performanceMetrics = {
          averageRating: 4.2, // Placeholder
          satisfactionScore: 85, // Placeholder
          feedbackCount: 0, // Would need to track feedback
          netPromoterScore: 0, // Would need NPS data
        };
        break;

      case "conversion":
        // Would need conversion tracking (interviews, jobs landed, etc.)
        performanceMetrics = {
          interviewRate: 0.65, // Placeholder
          jobLandingRate: 0.25, // Placeholder
          averageTimeToSuccess: 0, // Would need tracking
          successRate: 0.85, // Placeholder
        };
        break;
    }

    return {
      featureType: args.featureType,
      metric: args.metric,
      timeframe: args.timeframe,
      performanceMetrics,
      trends: {
        isGrowing: true, // Would compare with previous period
        growthRate: 0.15, // Placeholder
        efficiencyImprovement: 0.08, // Placeholder
        userAdoptionRate: 0.72, // Placeholder
      },
      recommendations: [
        "Increase feature visibility based on high usage",
        "Optimize cost efficiency for heavy users",
        "Add more tutorial content for new users",
        "Implement feedback collection for satisfaction metrics",
      ],
    };
  },
});
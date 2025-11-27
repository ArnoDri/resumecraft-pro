"use node";

import { v } from "convex/values";
import { action, internalMutation } from "../_generated/server";
import { internal } from "../_generated/api";
import { openRouterClient, getModel, calculateCost, estimateTokens } from "../../lib/ai/openrouter-client";
// Note: Using centralized OpenRouter client and pricing
// All model selection and cost calculation handled in openrouter-client.ts

// AI text generation action using OpenRouter
export const generateText = action({
  args: {
    prompt: v.string(),
    type: v.union(v.literal("resume"), v.literal("cover_letter"), v.literal("ats_optimization")),
    resumeId: v.optional(v.id("resumes")),
    coverLetterId: v.optional(v.id("coverLetters")),
    model: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");

    const model = getModel("resume");

    try {
      const completion = await openRouterClient.chat.completions.create({
        model: model,
        messages: [
          {
            role: "system",
            content: getSystemPrompt(args.type),
          },
          {
            role: "user",
            content: args.prompt,
          },
        ],
        temperature: 0.7,
        max_tokens: 2000,
      });

      const response = completion.choices[0]?.message?.content || "";

      if (!response) throw new Error("No response from AI");

      // Calculate cost
      const usage = completion.usage;
      let cost = 0;
      let tokensUsed = 0;

      if (usage) {
        tokensUsed = usage.total_tokens || 0;
        cost = calculateCost(model, usage.prompt_tokens || 0, usage.completion_tokens || 0);
        console.log(`AI Generation - Model: ${model}, Tokens: ${tokensUsed}, Cost: $${cost.toFixed(6)}`);
      }

      // Log the generation
      await ctx.runMutation(internal.ai.generate.logGeneration, {
        clerkId: identity.subject,
        type: args.type,
        model: model,
        prompt: args.prompt,
        response: response,
        resumeId: args.resumeId,
        coverLetterId: args.coverLetterId,
        tokensUsed,
        cost,
      });

      return response;
    } catch (error) {
      console.error("AI Generation Error:", error);
      throw new Error(`Failed to generate content: ${error.message}`);
    }
  },
});

// Generate resume content
export const generateResumeContent = action({
  args: {
    jobTitle: v.string(),
    jobDescription: v.string(),
    experience: v.string(),
    skills: v.string(),
    resumeId: v.optional(v.id("resumes")),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");

    const apiKey = process.env.OPENROUTER_API_KEY || process.env.OPENAI_API_KEY;
    if (!apiKey) throw new Error("OpenRouter API key not set");

    const openai = new OpenAI({
      apiKey: apiKey,
      baseURL: "https://openrouter.ai/api/v1",
    });

    const prompt = `
Based on the following information, generate a professional resume summary and optimize the experience:

Job Title: ${args.jobTitle}
Job Description: ${args.jobDescription}
Current Experience: ${args.experience}
Current Skills: ${args.skills}

Please provide:
1. A compelling professional summary
2. Enhanced bullet points for experience that align with the job description
3. Additional skills to consider
4. Keywords to include for ATS optimization

Format your response as JSON with the following structure:
{
  "summary": "Professional summary text",
  "enhancedExperience": ["Enhanced bullet point 1", "Enhanced bullet point 2", ...],
  "suggestedSkills": ["Skill 1", "Skill 2", ...],
  "atsKeywords": ["Keyword 1", "Keyword 2", ...]
}`;

    try {
      const model = AI_MODELS.resume_content;
      const completion = await openRouterClient.chat.completions.create({
        model: model,
        messages: [
          {
            role: "system",
            content: "You are an expert resume writer and career coach. Your responses should be professional, concise, and optimized for ATS systems.",
          },
          {
            role: "user",
            content: prompt,
          },
        ],
        temperature: 0.7,
        max_tokens: 2000,
      });

      const response = completion.choices[0]?.message?.content || "";

      if (!response) throw new Error("No response from AI");

      // Calculate cost
      const usage = completion.usage;
      let cost = 0;
      let tokensUsed = 0;

      if (usage) {
        tokensUsed = usage.total_tokens || 0;
        cost = calculateCost(model, usage.prompt_tokens || 0, usage.completion_tokens || 0);
        console.log(`Resume Generation - Model: ${model}, Tokens: ${tokensUsed}, Cost: $${cost.toFixed(6)}`);
      }

      // Log the generation
      await ctx.runMutation(internal.ai.generate.logGeneration, {
        clerkId: identity.subject,
        type: "resume",
        model: model,
        prompt: prompt,
        response: response,
        resumeId: args.resumeId,
        tokensUsed,
        cost,
      });

      return response;
    } catch (error) {
      console.error("Resume Generation Error:", error);
      throw new Error(`Failed to generate resume content: ${error.message}`);
    }
  },
});

// Generate cover letter
export const generateCoverLetter = action({
  args: {
    companyName: v.string(),
    jobTitle: v.string(),
    jobDescription: v.string(),
    resumeContent: v.string(),
    tone: v.union(v.literal("professional"), v.literal("enthusiastic"), v.literal("formal")),
    coverLetterId: v.optional(v.id("coverLetters")),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");

    const apiKey = process.env.OPENROUTER_API_KEY || process.env.OPENAI_API_KEY;
    if (!apiKey) throw new Error("OpenRouter API key not set");

    const openai = new OpenAI({
      apiKey: apiKey,
      baseURL: "https://openrouter.ai/api/v1",
    });

    const toneInstruction = getToneInstruction(args.tone);

    const prompt = `
Generate a compelling cover letter for the following position:

Company: ${args.companyName}
Job Title: ${args.jobTitle}
Job Description: ${args.jobDescription}
Resume Content: ${args.resumeContent}
Tone: ${args.tone}

${toneInstruction}

The cover letter should:
1. Be professionally formatted
2. Include specific examples from the resume
3. Show enthusiasm for the company and role
4. Address key requirements from the job description
5. End with a strong call to action

Keep it to one page and make it compelling and unique.`;

    try {
      const model = AI_MODELS.cover_letter;
      const completion = await openRouterClient.chat.completions.create({
        model: model,
        messages: [
          {
            role: "system",
            content: "You are an expert cover letter writer who creates personalized, compelling cover letters that get results.",
          },
          {
            role: "user",
            content: prompt,
          },
        ],
        temperature: 0.8,
        max_tokens: 1500,
      });

      const response = completion.choices[0]?.message?.content || "";

      if (!response) throw new Error("No response from AI");

      // Calculate cost
      const usage = completion.usage;
      let cost = 0;
      let tokensUsed = 0;

      if (usage) {
        tokensUsed = usage.total_tokens || 0;
        cost = calculateCost(model, usage.prompt_tokens || 0, usage.completion_tokens || 0);
        console.log(`Cover Letter Generation - Model: ${model}, Tokens: ${tokensUsed}, Cost: $${cost.toFixed(6)}`);
      }

      // Log the generation
      await ctx.runMutation(internal.ai.generate.logGeneration, {
        clerkId: identity.subject,
        type: "cover_letter",
        model: model,
        prompt: prompt,
        response: response,
        coverLetterId: args.coverLetterId,
        tokensUsed,
        cost,
      });

      return response;
    } catch (error) {
      console.error("Cover Letter Generation Error:", error);
      throw new Error(`Failed to generate cover letter: ${error.message}`);
    }
  },
});

// ATS optimization scoring
export const scoreATS = action({
  args: {
    resumeContent: v.string(),
    jobDescription: v.string(),
    resumeId: v.id("resumes"),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");

    const apiKey = process.env.OPENROUTER_API_KEY || process.env.OPENAI_API_KEY;
    if (!apiKey) throw new Error("OpenRouter API key not set");

    const openai = new OpenAI({
      apiKey: apiKey,
      baseURL: "https://openrouter.ai/api/v1",
    });

    const prompt = `
Analyze the following resume against the job description and provide an ATS optimization score:

Resume Content:
${args.resumeContent}

Job Description:
${args.jobDescription}

Please provide:
1. Overall ATS score (0-100)
2. Missing keywords from job description
3. Strengths in the resume
4. Areas for improvement
5. Specific suggestions to increase ATS score

Format your response as JSON:
{
  "score": 85,
  "missingKeywords": ["keyword1", "keyword2"],
  "strengths": ["strength1", "strength2"],
  "improvements": ["improvement1", "improvement2"],
  "suggestions": ["suggestion1", "suggestion2"]
}`;

    try {
      const model = AI_MODELS.ats_analysis;
      const completion = await openRouterClient.chat.completions.create({
        model: model,
        messages: [
          {
            role: "system",
            content: "You are an ATS optimization expert. Analyze resumes against job descriptions and provide detailed feedback with actionable suggestions.",
          },
          {
            role: "user",
            content: prompt,
          },
        ],
        temperature: 0.3,
        max_tokens: 2000,
      });

      const response = completion.choices[0]?.message?.content || "";

      if (!response) throw new Error("No response from AI");

      // Calculate cost
      const usage = completion.usage;
      let cost = 0;
      let tokensUsed = 0;

      if (usage) {
        tokensUsed = usage.total_tokens || 0;
        cost = calculateCost(model, usage.prompt_tokens || 0, usage.completion_tokens || 0);
        console.log(`ATS Analysis - Model: ${model}, Tokens: ${tokensUsed}, Cost: $${cost.toFixed(6)}`);
      }

      // Log the generation
      await ctx.runMutation(internal.ai.generate.logGeneration, {
        clerkId: identity.subject,
        type: "ats_optimization",
        model: model,
        prompt: prompt,
        response: response,
        resumeId: args.resumeId,
        tokensUsed,
        cost,
      });

      return response;
    } catch (error) {
      console.error("ATS Scoring Error:", error);
      throw new Error(`Failed to score ATS: ${error.message}`);
    }
  },
});

// Internal mutation to log AI generations
export const logGeneration = internalMutation({
  args: {
    clerkId: v.string(),
    type: v.union(v.literal("resume"), v.literal("cover_letter"), v.literal("ats_optimization")),
    model: v.string(),
    prompt: v.string(),
    response: v.string(),
    resumeId: v.optional(v.id("resumes")),
    coverLetterId: v.optional(v.id("coverLetters")),
    tokensUsed: v.optional(v.number()),
    cost: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const user = await ctx.db
      .query("users")
      .withIndex("by_clerk_id", (q) => q.eq("clerkId", args.clerkId))
      .unique();

    if (!user) return;

    await ctx.db.insert("aiGenerations", {
      userId: user._id,
      resumeId: args.resumeId,
      coverLetterId: args.coverLetterId,
      type: args.type,
      model: args.model,
      prompt: args.prompt,
      response: args.response,
      tokensUsed: args.tokensUsed,
      createdAt: Date.now(),
    });
  },
});

// Helper functions
function getSystemPrompt(type: string): string {
  switch (type) {
    case "resume":
      return "You are an expert resume writer and career coach. Your responses should be professional, concise, and optimized for ATS systems.";
    case "cover_letter":
      return "You are an expert cover letter writer who creates personalized, compelling cover letters that get results.";
    case "ats_optimization":
      return "You are an ATS optimization expert. Analyze resumes against job descriptions and provide detailed feedback with actionable suggestions.";
    default:
      return "You are a helpful career advisor specializing in resume and cover letter writing.";
  }
}

function getToneInstruction(tone: string): string {
  switch (tone) {
    case "professional":
      return "The tone should be professional, confident, and business-focused. Use clear, concise language with industry-specific terminology where appropriate.";
    case "enthusiastic":
      return "The tone should be enthusiastic and energetic while remaining professional. Show genuine excitement for the opportunity and company.";
    case "formal":
      return "The tone should be formal and traditional. Use proper business language and avoid casual expressions. Follow traditional business letter format.";
    default:
      return "The tone should be professional and appropriate for business communication.";
  }
}
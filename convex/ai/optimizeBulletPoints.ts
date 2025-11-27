"use node";

import { v } from "convex/values";
import { action, internalMutation } from "../_generated/server";
import { internal } from "../_generated/api";
import { openRouterClient, getModel, calculateCost, estimateTokens } from "../../lib/ai/openrouter-client";

// Optimize resume bullet points with action verbs and metrics
export const optimizeBulletPoints = action({
  args: {
    experiences: v.array(v.object({
      company: v.string(),
      position: v.string(),
      duration: v.string(),
      responsibilities: v.string(),
      current: v.boolean(),
    })),
    targetKeywords: v.array(v.string()),
    jobDescription: v.optional(v.string()),
    isTechnical: v.optional(v.boolean()),
    resumeId: v.optional(v.id("resumes")),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");

    // Choose model based on whether it's technical
    const model = args.isTechnical ? getModel("technical") : getModel("resume");

    const prompt = `Transform these work experiences into 3-5 powerful, ATS-optimized bullet points for each position.

Experiences:
${args.experiences.map(exp => `
Company: ${exp.company}
Position: ${exp.position}
Duration: ${exp.duration}
Current: ${exp.current ? "Yes" : "No"}
Responsibilities: ${exp.responsibilities}
`).join('\n')}

Target Keywords to include: ${args.targetKeywords.join(', ')}

${args.jobDescription ? `Job Description Context:\n${args.jobDescription.slice(0, 800)}\n` : ''}

For each experience, create bullet points that:
- Start with strong action verbs (Managed, Developed, Led, Implemented, etc.)
- Include quantifiable achievements and metrics (%, $, numbers)
- Incorporate target keywords naturally
- Focus on impact and results rather than just responsibilities
- Are ATS-friendly with clear, professional language
- Demonstrate career progression and growth
- Use the STAR method (Situation, Task, Action, Result) where applicable

Format your response as JSON:
{
  "optimizedExperiences": [
    {
      "company": "Company Name",
      "position": "Position Title",
      "bulletPoints": [
        "• Led development of X resulting in Y% improvement",
        "• Managed team of Z engineers delivering $M in value",
        "• Implemented new process reducing costs by $K"
      ]
    }
  ],
  "additionalKeywords": ["keyword1", "keyword2"],
  "optimizationTips": ["tip1", "tip2"]
}

Make the bullet points compelling, specific, and tailored to the target keywords.`;

    try {
      const completion = await openRouterClient.chat.completions.create({
        model: model,
        messages: [
          {
            role: "system",
            content: "You are an expert resume writer specializing in transforming job responsibilities into achievement-focused bullet points that impress both ATS systems and human recruiters. Your bullet points always start with strong action verbs and include quantifiable metrics.",
          },
          {
            role: "user",
            content: prompt,
          },
        ],
        temperature: 0.6,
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
        console.log(`Bullet Points Optimization - Model: ${model}, Tokens: ${tokensUsed}, Cost: $${cost.toFixed(6)}`);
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
      console.error("Bullet Points Optimization Error:", error);
      throw new Error(`Failed to optimize bullet points: ${error.message}`);
    }
  },
});

// Generate skill recommendations based on job description
export const generateSkillRecommendations = action({
  args: {
    currentSkills: v.array(v.string()),
    jobDescription: v.string(),
    jobTitle: v.string(),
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

    const model = AI_MODELS.resume_content;

    const prompt = `Analyze the job description and recommend skills to add or emphasize on the resume.

Job Title: ${args.jobTitle}

Current Skills: ${args.currentSkills.join(', ')}

Job Description:
${args.jobDescription}

Please provide:
1. Skills from the job description that are missing from the current skills
2. In-demand skills for this role that would be valuable
3. Technical skills that would strengthen the application
4. Soft skills that match the company culture/role requirements

Format your response as JSON:
{
  "missingSkills": [
    {
      "skill": "Skill Name",
      "importance": "high|medium|low",
      "description": "Why this skill is important"
    }
  ],
  "recommendedSkills": [
    {
      "skill": "Skill Name",
      "category": "technical|soft|tool",
      "description": "Brief description of the skill"
    }
  ],
  "existingSkillsToEmphasize": [
    {
      "skill": "Existing Skill",
      "relevance": "Explanation of why it's highly relevant"
    }
  ]
}

Focus on skills that are in high demand and would significantly improve the candidate's chances.`;

    try {
      const completion = await openRouterClient.chat.completions.create({
        model: model,
        messages: [
          {
            role: "system",
            content: "You are a career coach and talent acquisition expert with deep knowledge of industry trends and in-demand skills. Provide actionable skill recommendations that will make candidates more competitive.",
          },
          {
            role: "user",
            content: prompt,
          },
        ],
        temperature: 0.5,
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
        console.log(`Skill Recommendations - Model: ${model}, Tokens: ${tokensUsed}, Cost: $${cost.toFixed(6)}`);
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
      console.error("Skill Recommendations Error:", error);
      throw new Error(`Failed to generate skill recommendations: ${error.message}`);
    }
  },
});
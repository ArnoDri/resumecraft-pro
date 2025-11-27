"use node";

import { v } from "convex/values";
import { action, internalMutation } from "../_generated/server";
import { internal } from "../_generated/api";
import { openRouterClient, getModel, calculateCost, estimateTokens } from "../../lib/ai/openrouter-client";

// Generate interview questions based on job description and resume
export const generateInterviewQuestions = action({
  args: {
    jobTitle: v.string(),
    jobDescription: v.string(),
    resumeContent: v.string(),
    questionType: v.union(v.literal("behavioral"), v.literal("technical"), v.literal("situational"), v.literal("all")),
    difficulty: v.union(v.literal("easy"), v.literal("medium"), v.literal("hard")),
    resumeId: v.optional(v.id("resumes")),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");

    const model = getModel("resume");

    const prompt = `Generate interview questions for the following position:

Job Title: ${args.jobTitle}
Difficulty Level: ${args.difficulty}
Question Type: ${args.questionType}

Job Description:
${args.jobDescription}

Candidate's Resume:
${args.resumeContent}

Please generate 10-15 interview questions that:
1. Are directly relevant to the job requirements
2. Test the candidate's qualifications based on their resume
3. Match the specified difficulty level (${args.difficulty})
4. Include a mix of question types if "all" is selected
5. Are designed to assess both technical skills and cultural fit

Format your response as JSON:
{
  "questions": [
    {
      "question": "The actual interview question",
      "type": "behavioral|technical|situational",
      "category": "leadership|problem_solving|technical_skills|cultural_fit|etc",
      "difficulty": "easy|medium|hard",
      "whatTheyreLookingFor": "Explanation of what the interviewer wants to assess",
      "sampleAnswer": "A brief example of a good answer approach"
    }
  ],
  "preparationTips": [
    "Tip 1 for preparing for these questions",
    "Tip 2 for preparing for these questions"
  ],
  "keyAreasToFocus": [
    "Area 1 that's heavily emphasized",
    "Area 2 that's heavily emphasized"
  ]
}

Make the questions realistic and challenging enough for the ${args.difficulty} difficulty level.`;

    try {
      const completion = await openRouterClient.chat.completions.create({
        model: model,
        messages: [
          {
            role: "system",
            content: "You are an experienced hiring manager and interview coach with deep expertise in conducting interviews across various industries and roles. Generate realistic, challenging interview questions that truly assess candidate capabilities.",
          },
          {
            role: "user",
            content: prompt,
          },
        ],
        temperature: 0.7,
        max_tokens: 2500,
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
        console.log(`Interview Questions Generation - Model: ${model}, Tokens: ${tokensUsed}, Cost: $${cost.toFixed(6)}`);
      }

      // Log the generation
      await ctx.runMutation(internal.ai.analytics.logGeneration, {
        clerkId: identity.subject,
        type: "interview_prep",
        model: model,
        prompt: prompt,
        response: response,
        resumeId: args.resumeId,
        tokensUsed,
        cost,
      });

      return response;
    } catch (error) {
      console.error("Interview Questions Generation Error:", error);
      throw new Error(`Failed to generate interview questions: ${error.message}`);
    }
  },
});

// Generate STAR method answers for behavioral questions
export const generateSTARAnswers = action({
  args: {
    behavioralQuestion: v.string(),
    resumeContent: v.string(),
    jobTitle: v.string(),
    resumeId: v.optional(v.id("resumes")),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");

    const model = getModel("resume");

    const prompt = `Help me craft a compelling STAR method answer for this behavioral interview question.

Behavioral Question: ${args.behavioralQuestion}
Job Title: ${args.jobTitle}

Candidate's Resume (for relevant experiences):
${args.resumeContent}

Please provide a structured STAR (Situation, Task, Action, Result) answer that:
1. Uses real experiences from the candidate's background
2. Demonstrates relevant skills and achievements
3. Is specific and quantifiable where possible
4. Shows problem-solving and leadership capabilities
5. Is concise yet comprehensive (2-3 minutes when spoken)

Format your response as JSON:
{
  "starAnswer": {
    "situation": "Brief description of the context and background",
    "task": "The specific challenge or goal that needed to be addressed",
    "action": "The specific steps you took to address the situation",
    "result": "The outcomes and what you learned, with metrics where possible"
  },
  "alternativeApproaches": [
    "Alternative situation 1 if you don't have the exact experience",
    "Alternative situation 2 from a different context"
  ],
  "keyPointsToEmphasize": [
    "Important skills or qualities to highlight",
    "Metrics or results to mention"
  ],
  "followUpQuestions": [
    "Potential follow-up questions the interviewer might ask",
    "How to prepare for these follow-ups"
  ]
}

Make the answer authentic to the candidate's experience while being impressive and relevant to the ${args.jobTitle} role.`;

    try {
      const completion = await openRouterClient.chat.completions.create({
        model: model,
        messages: [
          {
            role: "system",
            content: "You are an expert interview coach who specializes in helping candidates craft compelling, authentic behavioral interview answers using the STAR method. Your answers are realistic, impressive, and tailored to each candidate's actual experience.",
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
        console.log(`STAR Answer Generation - Model: ${model}, Tokens: ${tokensUsed}, Cost: $${cost.toFixed(6)}`);
      }

      // Log the generation
      await ctx.runMutation(internal.ai.analytics.logGeneration, {
        clerkId: identity.subject,
        type: "interview_prep",
        model: model,
        prompt: prompt,
        response: response,
        resumeId: args.resumeId,
        tokensUsed,
        cost,
      });

      return response;
    } catch (error) {
      console.error("STAR Answer Generation Error:", error);
      throw new Error(`Failed to generate STAR answer: ${error.message}`);
    }
  },
});

// Generate company research and talking points
export const generateCompanyResearch = action({
  args: {
    companyName: v.string(),
    jobTitle: v.string(),
    industry: v.optional(v.string()),
    resumeId: v.optional(v.id("resumes")),
  },
  handler: async (ctx, args) => {
    const identity = await ctx.auth.getUserIdentity();
    if (!identity) throw new Error("Not authenticated");

    const model = getModel("resume");

    const prompt = `Generate company research and talking points for an interview.

Company: ${args.companyName}
Position: ${args.jobTitle}
Industry: ${args.industry || "Not specified"}

Please provide comprehensive research that would help a candidate prepare for an interview, including:

1. Company background and mission
2. Recent news and achievements
3. Key products/services and market position
4. Company culture and values (based on public information)
5. Recent challenges or opportunities
6. Questions to ask the interviewer
7. How to position yourself as a good fit

Format your response as JSON:
{
  "companyOverview": {
    "mission": "Company mission statement",
    "founded": "Year founded",
    "size": "Company size (employees, revenue if known)",
    "industry": "Primary industry"
  },
  "recentDevelopments": [
    "Recent news, product launches, or achievements",
    "Industry trends affecting the company"
  ],
  "companyCulture": {
    "values": "Known company values and work environment",
    "workStyle": "Typical work culture (remote, hybrid, in-office)",
    "growthOpportunities": "Career development potential"
  },
  "interviewTalkingPoints": [
    "Key points about the company to mention",
    "How your skills align with their needs",
    "Ways to show you've done your research"
  ],
  "questionsToAsk": [
    "Insightful questions about the role",
    "Questions about team and culture",
    "Questions about growth and development"
  ],
  "positioningStrategy": {
    "howToAlign": "How to position yourself as the ideal candidate",
    "keySkillsToHighlight": "Skills most relevant to this company",
    "culturalFitPoints": "Ways to demonstrate cultural alignment"
  }
}

Focus on providing actionable, specific information that would genuinely help someone excel in the interview.`;

    try {
      const completion = await openRouterClient.chat.completions.create({
        model: model,
        messages: [
          {
            role: "system",
            content: "You are a career coach and recruitment expert with extensive knowledge about company research and interview preparation. Provide practical, actionable advice that helps candidates stand out in interviews.",
          },
          {
            role: "user",
            content: prompt,
          },
        ],
        temperature: 0.6,
        max_tokens: 3000,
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
        console.log(`Company Research Generation - Model: ${model}, Tokens: ${tokensUsed}, Cost: $${cost.toFixed(6)}`);
      }

      // Log the generation
      await ctx.runMutation(internal.ai.analytics.logGeneration, {
        clerkId: identity.subject,
        type: "interview_prep",
        model: model,
        prompt: prompt,
        response: response,
        resumeId: args.resumeId,
        tokensUsed,
        cost,
      });

      return response;
    } catch (error) {
      console.error("Company Research Generation Error:", error);
      throw new Error(`Failed to generate company research: ${error.message}`);
    }
  },
});
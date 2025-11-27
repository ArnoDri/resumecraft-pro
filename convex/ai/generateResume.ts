"use node";

import { action } from "../_generated/server";
import { v } from "convex/values";
import { openRouterClient, getModel, estimateTokens, calculateCost } from "../../lib/ai/openrouter-client";

// Generate professional resume content
export const generateResumeContent = action({
  args: {
    type: v.union(v.literal("summary"), v.literal("experience"), v.literal("skills"), v.literal("achievements")),
    context: v.string(),
    jobTitle: v.optional(v.string()),
    industry: v.optional(v.string()),
    experience: v.optional(v.string()),
    keywords: v.optional(v.array(v.string())),
    tone: v.optional(v.union(v.literal("professional"), v.literal("enthusiastic"), v.literal("formal"))),
  },
  handler: async (ctx, args) => {
    const modelType = args.type === "summary" ? "resume" : "basic";
    const model = openRouterClient.chat.completions.create({
      model: getModel(modelType),
      messages: [
        {
          role: "system",
          content: `You are an expert resume writer and career coach with 15+ years of experience helping professionals land their dream jobs.

Your task is to generate compelling, ATS-optimized resume content that highlights achievements, quantifies results, and uses industry-specific keywords.

Key principles:
1. Focus on achievements, not just responsibilities
2. Use strong action verbs and measurable metrics
3. Include relevant keywords for ATS optimization
4. Maintain professional, ${args.tone || "professional"} tone
5. Highlight transferable skills and quantifiable impact
6. Use industry-standard terminology and formatting`
        },
        {
          role: "user",
          content: `Generate ${args.type} content for a resume with the following context:

Job Title: ${args.jobTitle || "Not specified"}
Industry: ${args.industry || "Not specified"}
Experience Level: ${args.experience || "Not specified"}

Context Information:
${args.context}

${args.keywords ? `Keywords to incorporate: ${args.keywords.join(", ")}` : ""}

Please provide polished, professional content that will help the applicant stand out to both ATS systems and human recruiters.`
        }
      ],
      temperature: 0.7,
      max_tokens: 1500,
    });

    const result = await model;
    const response = result.choices[0]?.message?.content || "";

    // Estimate usage for analytics
    const inputTokens = estimateTokens(JSON.stringify(args));
    const outputTokens = estimateTokens(response);
    const cost = calculateCost(getModel(modelType), inputTokens, outputTokens);

    return {
      content: response,
      tokens: {
        input: inputTokens,
        output: outputTokens,
        total: inputTokens + outputTokens
      },
      cost,
      model: getModel(modelType)
    };
  },
});

// Optimize bullet points from responsibilities to achievements
export const optimizeBulletPoints = action({
  args: {
    responsibilities: v.array(v.string()),
    jobTitle: v.string(),
    industry: v.optional(v.string()),
    metrics: v.optional(v.array(v.string())),
  },
  handler: async (ctx, args) => {
    const model = openRouterClient.chat.completions.create({
      model: getModel("technical"),
      messages: [
        {
          role: "system",
          content: `You are an expert resume optimizer who transforms basic job responsibilities into impressive, quantified achievements.

Your task is to convert each responsibility into a powerful bullet point that:
1. Starts with a strong action verb
2. Includes specific metrics and numbers where possible
3. Demonstrates measurable impact and results
4. Uses industry-specific terminology
5. Highlights leadership, problem-solving, and business impact
6. Follows the STAR method (Situation, Task, Action, Result) when relevant

If specific metrics aren't provided, use realistic estimates based on industry standards.`
        },
        {
          role: "user",
          content: `Transform these job responsibilities into achievement-focused bullet points:

Job Title: ${args.jobTitle}
Industry: ${args.industry || "Not specified"}

Responsibilities to optimize:
${args.responsibilities.map((resp, index) => `${index + 1}. ${resp}`).join("\n")}

${args.metrics ? `Available metrics/data to incorporate: ${args.metrics.join(", ")}` : ""}

Provide optimized bullet points that will impress recruiters and pass ATS screening.`
        }
      ],
      temperature: 0.8,
      max_tokens: 2000,
    });

    const result = await model;
    const response = result.choices[0]?.message?.content || "";

    const inputTokens = estimateTokens(JSON.stringify(args));
    const outputTokens = estimateTokens(response);
    const cost = calculateCost(getModel("technical"), inputTokens, outputTokens);

    return {
      optimizedPoints: response.split("\n").filter(point => point.trim()),
      tokens: {
        input: inputTokens,
        output: outputTokens,
        total: inputTokens + outputTokens
      },
      cost,
      model: getModel("technical")
    };
  },
});

// Extract and enhance skills from experience
export const extractAndEnhanceSkills = action({
  args: {
    experience: v.string(),
    jobTitle: v.string(),
    targetRole: v.optional(v.string()),
    industry: v.optional(v.string()),
  },
  handler: async (ctx, args) => {
    const model = openRouterClient.chat.completions.create({
      model: getModel("ats"),
      messages: [
        {
          role: "system",
          content: `You are an expert skills analyst and career coach who identifies both explicit and implicit skills from professional experience.

Your task is to:
1. Extract technical skills mentioned in the experience
2. Identify soft skills demonstrated through achievements
3. Suggest additional skills that would be valuable for the target role
4. Categorize skills appropriately (Technical, Business, Leadership, etc.)
5. Highlight in-demand skills for the industry
6. Suggest skill levels where appropriate (Beginner, Intermediate, Advanced, Expert)

Focus on skills that are valuable for ATS systems and current job market demands.`
        },
        {
          role: "user",
          content: `Analyze and extract skills from this professional experience:

Job Title: ${args.jobTitle}
Target Role: ${args.targetRole || "Similar role"}
Industry: ${args.industry || "Not specified"}

Experience Description:
${args.experience}

Provide a comprehensive breakdown of skills with categories and suggested enhancements.`
        }
      ],
      temperature: 0.6,
      max_tokens: 1500,
    });

    const result = await model;
    const response = result.choices[0]?.message?.content || "";

    const inputTokens = estimateTokens(JSON.stringify(args));
    const outputTokens = estimateTokens(response);
    const cost = calculateCost(getModel("ats"), inputTokens, outputTokens);

    return {
      skillsAnalysis: response,
      tokens: {
        input: inputTokens,
        output: outputTokens,
        total: inputTokens + outputTokens
      },
      cost,
      model: getModel("ats")
    };
  },
});

// Generate industry-specific keywords for ATS optimization
export const generateATSKeywords = action({
  args: {
    jobTitle: v.string(),
    industry: v.string(),
    experience: v.string(),
    targetCompanies: v.optional(v.array(v.string())),
  },
  handler: async (ctx, args) => {
    const model = openRouterClient.chat.completions.create({
      model: getModel("ats"),
      messages: [
        {
          role: "system",
          content: `You are an ATS optimization specialist who understands how applicant tracking systems work and what keywords recruiters search for.

Your task is to generate a comprehensive list of keywords that will:
1. Improve ATS matching scores
2. Align with current job market trends
3. Include industry-specific terminology
4. Cover technical, business, and leadership keywords
5. Include both common and advanced terms
6. Target keywords used by major companies in the industry

Focus on keywords that actual recruiters and ATS systems are looking for.`
        },
        {
          role: "user",
          content: `Generate ATS-optimized keywords for this profile:

Job Title: ${args.jobTitle}
Industry: ${args.industry}
Target Companies: ${args.targetCompanies?.join(", ") || "Not specified"}

Experience Summary:
${args.experience}

Provide keywords categorized by type (Technical, Business, Leadership, Tools, Certifications, etc.) with priority levels.`
        }
      ],
      temperature: 0.5,
      max_tokens: 2000,
    });

    const result = await model;
    const response = result.choices[0]?.message?.content || "";

    const inputTokens = estimateTokens(JSON.stringify(args));
    const outputTokens = estimateTokens(response);
    const cost = calculateCost(getModel("ats"), inputTokens, outputTokens);

    return {
      keywords: response,
      tokens: {
        input: inputTokens,
        output: outputTokens,
        total: inputTokens + outputTokens
      },
      cost,
      model: getModel("ats")
    };
  },
});
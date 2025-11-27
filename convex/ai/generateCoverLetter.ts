"use node";

import { action } from "../_generated/server";
import { v } from "convex/values";
import { openRouterClient, getModel, estimateTokens, calculateCost } from "../../lib/ai/openrouter-client";

// Generate custom cover letters for specific companies/roles
export const generateCoverLetter = action({
  args: {
    resumeContent: v.string(),
    targetCompany: v.string(),
    targetPosition: v.string(),
    jobDescription: v.optional(v.string()),
    tone: v.union(v.literal("professional"), v.literal("enthusiastic"), v.literal("formal"), v.literal("conversational")),
    keyPoints: v.optional(v.array(v.string())),
    companyResearch: v.optional(v.string()),
    length: v.union(v.literal("concise"), v.literal("standard"), v.literal("detailed")),
  },
  handler: async (ctx, args) => {
    const model = openRouterClient.chat.completions.create({
      model: getModel("resume"),
      messages: [
        {
          role: "system",
          content: `You are an expert cover letter writer and career coach with a 15-year track record of helping professionals land interviews at top companies.

Your expertise includes:
- Crafting personalized, compelling cover letters that showcase unique value
- Integrating company research and cultural alignment
- Matching tone to company culture and industry norms
- Highlighting relevant achievements and transferable skills
- Creating narratives that connect past experience to future contributions
- Optimizing for both human readers and ATS systems

Cover Letter Structure:
1. Hook: Strong opening that grabs attention and shows genuine interest
2. Connection: Link between background and the company's needs/values
3. Evidence: Specific achievements that prove capability for the role
4. Alignment: How their values and goals match the company's culture
5. Vision: Future contributions and enthusiasm for the opportunity
6. Call to Action: Clear next steps and expression of confidence

Tone Guidelines:
- Professional: Formal, polished, and respectful for traditional industries
- Enthusiastic: Energetic and passionate for startups and creative roles
- Formal: Highly structured for corporate and academic positions
- Conversational: Approachable and authentic for modern companies`
        },
        {
          role: "user",
          content: `Generate a ${args.length} cover letter with a ${args.tone} tone for this application:

Target Company: ${args.targetCompany}
Target Position: ${args.targetPosition}

Resume Content/Key Experience:
${args.resumeContent}

${args.jobDescription ? `Job Description:\n${args.jobDescription}` : ""}

${args.keyPoints ? `Key Points to Emphasize:\n${args.keyPoints.join("\n")}` : ""}

${args.companyResearch ? `Company Research:\n${args.companyResearch}` : ""}

Create a compelling, personalized cover letter that demonstrates genuine interest and proves the candidate is perfect for this specific role and company.`
        }
      ],
      temperature: 0.8,
      max_tokens: 2000,
    });

    const result = await model;
    const response = result.choices[0]?.message?.content || "";

    const inputTokens = estimateTokens(JSON.stringify(args));
    const outputTokens = estimateTokens(response);
    const cost = calculateCost(getModel("resume"), inputTokens, outputTokens);

    return {
      coverLetter: response,
      tokens: {
        input: inputTokens,
        output: outputTokens,
        total: inputTokens + outputTokens
      },
      cost,
      model: getModel("resume")
    };
  },
});

// Research company for personalized cover letter content
export const researchCompany = action({
  args: {
    companyName: v.string(),
    industry: v.string(),
    targetPosition: v.string(),
    recentNews: v.optional(v.array(v.string())),
  },
  handler: async (ctx, args) => {
    const model = openRouterClient.chat.completions.create({
      model: getModel("basic"),
      messages: [
        {
          role: "system",
          content: `You are a business researcher who specializes in analyzing companies for job applicants.

Your task is to provide insights that will help create personalized cover letters and interview preparation.

Focus on:
1. Company culture, values, and mission
2. Recent achievements, projects, or initiatives
3. Industry position and competitive advantages
4. Growth trajectory and future plans
5. Team structure and working environment
6. Technologies, methodologies, or approaches they use
7. Common challenges they face (and how the applicant can help)
8. Alignment opportunities between applicant skills and company needs

Note: If you cannot access real-time information, provide general guidance on the type of research to conduct and typical characteristics for companies in this industry/position.`
        },
        {
          role: "user",
          content: `Research this company for cover letter personalization:

Company: ${args.companyName}
Industry: ${args.industry}
Target Position: ${args.targetPosition}

${args.recentNews ? `Recent News/Events:\n${args.recentNews.join("\n")}` : ""}

Provide actionable insights for creating a compelling, personalized cover letter and preparing for interviews. Focus on information that demonstrates genuine interest and research.`
        }
      ],
      temperature: 0.6,
      max_tokens: 1500,
    });

    const result = await model;
    const response = result.choices[0]?.message?.content || "";

    const inputTokens = estimateTokens(JSON.stringify(args));
    const outputTokens = estimateTokens(response);
    const cost = calculateCost(getModel("basic"), inputTokens, outputTokens);

    return {
      research: response,
      tokens: {
        input: inputTokens,
        output: outputTokens,
        total: inputTokens + outputTokens
      },
      cost,
      model: getModel("basic")
    };
  },
});

// Optimize cover letter for specific job description
export const optimizeCoverLetterForJob = action({
  args: {
    currentCoverLetter: v.string(),
    jobDescription: v.string(),
    targetCompany: v.string(),
    targetPosition: v.string(),
    resumeHighlights: v.string(),
  },
  handler: async (ctx, args) => {
    const model = openRouterClient.chat.completions.create({
      model: getModel("ats"),
      messages: [
        {
          role: "system",
          content: `You are an expert cover letter optimizer who specializes in aligning application materials with specific job requirements.

Your task is to:
1. Analyze the job description for key requirements, skills, and qualifications
2. Identify keywords and phrases that should be included
3. Ensure the cover letter addresses specific needs mentioned in the job posting
4. Highlight relevant achievements and experiences that match requirements
5. Maintain authenticity while optimizing for ATS systems and human readers
6. Strengthen the connection between the applicant's background and the role's demands

Optimization Focus:
- Include relevant keywords naturally
- Address specific qualifications and requirements
- Highlight transferable skills and achievements
- Demonstrate understanding of the role's challenges and responsibilities
- Show genuine enthusiasm for the specific opportunity
- Provide evidence of capability for key responsibilities`
        },
        {
          role: "user",
          content: `Optimize this cover letter for the specific job description:

Target Company: ${args.targetCompany}
Target Position: ${args.targetPosition}

Current Cover Letter:
${args.currentCoverLetter}

Job Description:
${args.jobDescription}

Resume Highlights:
${args.resumeHighlights}

Provide an optimized version that better aligns with the job requirements while maintaining the applicant's authentic voice and personality.`
        }
      ],
      temperature: 0.7,
      max_tokens: 2000,
    });

    const result = await model;
    const response = result.choices[0]?.message?.content || "";

    const inputTokens = estimateTokens(JSON.stringify(args));
    const outputTokens = estimateTokens(response);
    const cost = calculateCost(getModel("ats"), inputTokens, outputTokens);

    return {
      optimizedCoverLetter: response,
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

// Generate multiple cover letter variations
export const generateCoverLetterVariations = action({
  args: {
    baseContent: v.string(),
    targetCompany: v.string(),
    targetPosition: v.string(),
    jobDescription: v.string(),
    tones: v.array(v.union(v.literal("professional"), v.literal("enthusiastic"), v.literal("formal"), v.literal("conversational"))),
    aspects: v.optional(v.array(v.string())), // Different aspects to emphasize (leadership, technical, creative, etc.)
  },
  handler: async (ctx, args) => {
    const model = openRouterClient.chat.completions.create({
      model: getModel("chat"),
      messages: [
        {
          role: "system",
          content: `You are a versatile cover letter writer who can adapt content for different tones and emphasis areas.

Your task is to create multiple variations of a cover letter, each with:
1. A distinct tone as specified
2. Different aspects or strengths emphasized
3. Unique opening hooks and closing statements
4. Varied sentence structures and vocabulary
5. Consistent core message and qualifications
6. Authentic voice for each variation

Each variation should be compelling and suitable for the target company and position, while showcasing different facets of the applicant's personality and qualifications.`
        },
        {
          role: "user",
          content: `Generate cover letter variations for this application:

Target Company: ${args.targetCompany}
Target Position: ${args.targetPosition}

Base Content/Experience:
${args.baseContent}

Job Description:
${args.jobDescription}

Tones to create: ${args.tones.join(", ")}
${args.aspects ? `Aspects to emphasize: ${args.aspects.join(", ")}` : ""}

Create unique variations for each tone, each emphasizing different strengths while maintaining authenticity and professionalism.`
        }
      ],
      temperature: 0.9,
      max_tokens: 3000,
    });

    const result = await model;
    const response = result.choices[0]?.message?.content || "";

    const inputTokens = estimateTokens(JSON.stringify(args));
    const outputTokens = estimateTokens(response);
    const cost = calculateCost(getModel("chat"), inputTokens, outputTokens);

    return {
      variations: response,
      tokens: {
        input: inputTokens,
        output: outputTokens,
        total: inputTokens + outputTokens
      },
      cost,
      model: getModel("chat")
    };
  },
});
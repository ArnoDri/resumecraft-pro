"use node";

import { action } from "../_generated/server";
import { v } from "convex/values";
import { openRouterClient, getModel, estimateTokens, calculateCost } from "../../lib/ai/openrouter-client";

// Analyze resume against job description for ATS optimization
export const analyzeATSMatch = action({
  args: {
    resumeContent: v.string(),
    jobDescription: v.string(),
    jobTitle: v.string(),
    industry: v.string(),
    targetCompanies: v.optional(v.array(v.string())),
  },
  handler: async (ctx, args) => {
    const model = openRouterClient.chat.completions.create({
      model: getModel("ats"),
      messages: [
        {
          role: "system",
          content: `You are an expert ATS (Applicant Tracking System) analyst with deep knowledge of how major recruiting systems work, including Taleo, Workday, Greenhouse, Lever, and iCIMS.

Your expertise includes:
- Understanding how ATS algorithms parse and rank resumes
- Knowledge of keyword matching and semantic analysis
- Experience with format compatibility and parsing issues
- Insight into scoring algorithms and ranking factors
- Knowledge of industry-specific terminology and certifications
- Understanding of how to optimize content without keyword stuffing

ATS Analysis Framework:
1. **Keyword Matching**: Exact and semantic keyword alignment
2. **Skills Alignment**: Technical and soft skills coverage
3. **Experience Relevance**: Years of experience and level match
4. **Education Alignment**: Degrees, certifications, and qualifications
5. **Format Compatibility**: ATS-friendly structure and formatting
6. **Content Density**: Information density and relevance scoring
7. **Action Verbs**: Strong verbs that ATS systems recognize
8. **Quantifiable Results**: Metrics and achievements that stand out

Scoring Rubric (0-100):
- 90-100: Excellent match, likely to be top-ranked
- 80-89: Strong match, good chance of review
- 70-79: Moderate match, may need optimization
- 60-69: Weak match, significant gaps
- Below 60: Poor match, major revision needed`
        },
        {
          role: "user",
          content: `Analyze this resume against the job description for ATS optimization:

Job Title: ${args.jobTitle}
Industry: ${args.industry}
Target Companies: ${args.targetCompanies?.join(", ") || "Not specified"}

Resume Content:
${args.resumeContent}

Job Description:
${args.jobDescription}

Provide:
1. Overall ATS compatibility score (0-100)
2. Keyword analysis and missing terms
3. Skills gap assessment
4. Format recommendations
5. Content optimization suggestions
6. Specific improvements with priority levels
7. Estimated improvement potential

Focus on actionable recommendations that will significantly improve ATS ranking and interview chances.`
        }
      ],
      temperature: 0.3,
      max_tokens: 2500,
    });

    const result = await model;
    const response = result.choices[0]?.message?.content || "";

    const inputTokens = estimateTokens(JSON.stringify(args));
    const outputTokens = estimateTokens(response);
    const cost = calculateCost(getModel("ats"), inputTokens, outputTokens);

    return {
      analysis: response,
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

// Generate ATS-optimized resume sections
export const optimizeResumeForATS = action({
  args: {
    originalContent: v.string(),
    jobDescription: v.string(),
    targetKeywords: v.array(v.string()),
    section: v.union(v.literal("summary"), v.literal("experience"), v.literal("skills"), v.literal("education")),
    targetATS: v.optional(v.array(v.string())), // Specific ATS systems to target
  },
  handler: async (ctx, args) => {
    const model = openRouterClient.chat.completions.create({
      model: getModel("ats"),
      messages: [
        {
          role: "system",
          content: `You are an expert ATS optimization specialist who transforms resume content to maximize compatibility with Applicant Tracking Systems.

ATS Optimization Principles:
1. **Keyword Integration**: Naturally include target keywords without stuffing
2. **Standard Formatting**: Use ATS-friendly structure and simple formatting
3. **Action Verbs**: Start bullet points with strong, recognizable action verbs
4. **Quantifiable Results**: Include numbers, percentages, and measurable outcomes
5. **Industry Terminology**: Use standard industry terms and certifications
6. **Skill Representation**: Clearly list technical and business skills
7. **Avoid Graphics**: Remove images, tables, and complex formatting
8. **Consistent Structure**: Maintain chronological and logical flow

Content Optimization Rules:
- Keep it simple and readable
- Use standard section headers
- Include relevant keywords naturally
- Focus on achievements over responsibilities
- Use bullet points for readability
- Avoid special characters and symbols
- Include relevant certifications and education
- Minimize jargon unless industry-standard`
        },
        {
          role: "user",
          content: `Optimize this ${args.section} section for ATS compatibility:

Target ATS Systems: ${args.targetATS?.join(", ") || "All major ATS systems"}

Target Keywords to Include:
${args.targetKeywords.join(", ")}

Original Content:
${args.originalContent}

Job Description Context:
${args.jobDescription}

Provide an optimized version that:
1. Includes target keywords naturally
2. Uses ATS-friendly formatting
3. Highlights achievements with metrics
4. Maintains authenticity and professionalism
5. Is optimized for the specific job requirements

Also explain the key optimizations made and why they improve ATS compatibility.`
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
      optimizedContent: response,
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

// Compare resume with top performers for same role
export const competitorKeywordAnalysis = action({
  args: {
    resumeContent: v.string(),
    jobTitle: v.string(),
    industry: v.string(),
    experienceLevel: v.union(v.literal("entry"), v.literal("mid"), v.literal("senior"), v.literal("executive")),
    targetCompanies: v.array(v.string()),
  },
  handler: async (ctx, args) => {
    const model = openRouterClient.chat.completions.create({
      model: getModel("ats"),
      messages: [
        {
          role: "system",
          content: `You are an expert market analyst who specializes in analyzing competitive resume patterns and keyword trends for specific roles and industries.

Your analysis includes:
1. **Top Performer Keywords**: Terms and skills commonly found in resumes of successful candidates
2. **Industry Trends**: Emerging skills and technologies in high demand
3. **Company-Specific Language**: Terminology and focus areas of target companies
4. **Experience Level Patterns**: Keywords and skills appropriate for each career stage
5. **Certification Trends**: Relevant certifications and qualifications in demand
6. **Tools and Technologies**: Software, platforms, and tools mentioned frequently
7. **Soft Skills Emphasis**: Interpersonal and leadership skills that stand out
8. **Achievement Patterns**: Common types of achievements and metrics that impress recruiters

Analysis Framework:
- Identify gaps between current content and top performer patterns
- Suggest missing high-value keywords
- Recommend skill additions or enhancements
- Highlight areas where the resume exceeds or falls short of market standards
- Provide specific implementation strategies`
        },
        {
          role: "user",
          content: `Analyze this resume against competitive patterns for the role:

Job Title: ${args.jobTitle}
Industry: ${args.industry}
Experience Level: ${args.experienceLevel}
Target Companies: ${args.targetCompanies.join(", ")}

Current Resume Content:
${args.resumeContent}

Provide a comprehensive analysis including:
1. Keywords commonly used by successful candidates
2. Missing high-value terms and skills
3. Industry-specific terminology to add
4. Certification and qualification recommendations
5. Achievement patterns that stand out
6. Specific gaps and how to address them
7. Priority implementation suggestions
8. Estimated improvement potential

Focus on actionable insights that will significantly improve competitive positioning and ATS ranking.`
        }
      ],
      temperature: 0.4,
      max_tokens: 2500,
    });

    const result = await model;
    const response = result.choices[0]?.message?.content || "";

    const inputTokens = estimateTokens(JSON.stringify(args));
    const outputTokens = estimateTokens(response);
    const cost = calculateCost(getModel("ats"), inputTokens, outputTokens);

    return {
      competitorAnalysis: response,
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

// Generate ATS score improvement plan
export const generateATSImprovementPlan = action({
  args: {
    currentScore: v.number(),
    resumeContent: v.string(),
    jobDescription: v.string(),
    targetScore: v.number(),
    timeline: v.union(v.literal("immediate"), v.literal("1-week"), v.literal("2-weeks"), v.literal("1-month")),
    priorityAreas: v.optional(v.array(v.string())),
  },
  handler: async (ctx, args) => {
    const model = openRouterClient.chat.completions.create({
      model: getModel("technical"),
      messages: [
        {
          role: "system",
          content: `You are an expert ATS optimization strategist who creates detailed improvement plans to help candidates achieve their target scores and land interviews.

Your improvement plans include:
1. **Gap Analysis**: Specific areas needing improvement and why
2. **Priority Sequencing**: Order of optimizations for maximum impact
3. **Implementation Steps**: Detailed instructions for each improvement
4. **Timeline Management**: Realistic schedule for completing improvements
5. **Impact Estimation**: Expected score improvement for each change
6. **Quality Assurance**: Checklist to maintain authenticity and professionalism
7. **Testing Strategy**: How to validate improvements before applying

Improvement Categories:
- Content Optimization: Keywords, skills, achievements
- Format Optimization: ATS-friendly structure and layout
- Section Enhancement: Improving specific resume sections
- Skills Integration: Adding missing high-value skills
- Achievement Quantification: Adding metrics and measurable results
- Keyword Integration: Natural inclusion of target terms
- Certification Addition: Relevant qualifications to include`
        },
        {
          role: "user",
          content: `Create an ATS score improvement plan:

Current ATS Score: ${args.currentScore}/100
Target ATS Score: ${args.targetScore}/100
Timeline: ${args.timeline}
Score Gap: ${args.targetScore - args.currentScore} points

${args.priorityAreas ? `Priority Focus Areas: ${args.priorityAreas.join(", ")}` : ""}

Resume Content:
${args.resumeContent}

Job Description:
${args.jobDescription}

Provide a detailed improvement plan including:
1. Specific actions to take (with priority levels)
2. Expected score impact for each action
3. Implementation timeline within ${args.timeline}
4. Step-by-step instructions for each improvement
5. Quality checkpoints to maintain authenticity
6. Validation methods to measure improvement
7. Risk mitigation (what to avoid)
8. Success metrics and next steps

Focus on the most impactful changes that will help reach ${args.targetScore}/100 while maintaining the applicant's authentic voice and professional integrity.`
        }
      ],
      temperature: 0.5,
      max_tokens: 2500,
    });

    const result = await model;
    const response = result.choices[0]?.message?.content || "";

    const inputTokens = estimateTokens(JSON.stringify(args));
    const outputTokens = estimateTokens(response);
    const cost = calculateCost(getModel("technical"), inputTokens, outputTokens);

    return {
      improvementPlan: response,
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
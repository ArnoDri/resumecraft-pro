"use node";

import { action } from "../_generated/server";
import { v } from "convex/values";
import { openRouterClient, getModel, estimateTokens, calculateCost } from "../../lib/ai/openrouter-client";

// Resume version comparison and improvement suggestions
export const compareResumeVersions = action({
  args: {
    currentResume: v.string(),
    previousResume: v.string(),
    jobDescription: v.string(),
    jobTitle: v.string(),
    targetCompanies: v.optional(v.array(v.string>()),
    focusAreas: v.optional(v.array(v.string())), // ATS optimization, achievements, skills, etc.
  },
  handler: async (ctx, args) => {
    const model = openRouterClient.chat.completions.create({
      model: getModel("ats"),
      messages: [
        {
          role: "system",
          content: `You are an expert resume analyst and career coach who specializes in comparing resume versions and providing actionable improvement recommendations.

Your expertise includes:
- Identifying strengths and weaknesses in different resume versions
- Analyzing improvements and regressions between versions
- Understanding ATS optimization and keyword density
- Recognizing achievement-focused vs responsibility-focused content
- Evaluating format, structure, and visual presentation
- Assessing alignment with target job requirements
- Providing specific, actionable improvement suggestions

Comparison Framework:
1. **Content Analysis**: Changes in experience, skills, and achievements
2. **Keyword Optimization**: ATS keyword additions and removals
3. **Achievement Focus**: Shift from responsibilities to quantifiable results
4. **Format Improvements**: Structural and presentation changes
5. **Target Alignment**: Better alignment with job requirements
6. **Impact Assessment**: Which changes improve interview chances
7. **Gap Analysis**: Missing elements that could enhance the resume
8. **Priority Recommendations**: Most impactful changes to make next

Scoring Criteria:
- ATS Compatibility (0-100)
- Achievement Focus (0-100)
- Keyword Optimization (0-100)
- Format Professionalism (0-100)
- Overall Impact (0-100)`
        },
        {
          role: "user",
          content: `Compare these two resume versions and provide improvement recommendations:

Target Role: ${args.jobTitle}
${args.targetCompanies ? `Target Companies: ${args.targetCompanies.join(", ")}` : ""}
${args.focusAreas ? `Focus Areas: ${args.focusAreas.join(", ")}` : ""}

PREVIOUS VERSION:
${args.previousResume}

CURRENT VERSION:
${args.currentResume}

Job Description Context:
${args.jobDescription}

Provide a comprehensive analysis including:
1. **Version Comparison**: Detailed analysis of changes between versions
2. **Improvements Made**: What got better and why it matters
3. **Potential Regressions**: Changes that might hurt effectiveness
4. **ATS Impact Analysis**: How changes affect ATS scoring
5. **Achievement Enhancement**: Opportunities to strengthen results focus
6. **Missing Opportunities**: High-impact improvements not yet made
7. **Priority Action Items**: Top 5 changes to implement next
8. **Scoring Comparison**: Before/after scores for key metrics

Focus on actionable insights that will significantly improve interview chances and ATS ranking.`
        }
      ],
      temperature: 0.5,
      max_tokens: 3000,
    });

    const result = await model;
    const response = result.choices[0]?.message?.content || "";

    const inputTokens = estimateTokens(JSON.stringify(args));
    const outputTokens = estimateTokens(response);
    const cost = calculateCost(getModel("ats"), inputTokens, outputTokens);

    return {
      comparisonAnalysis: response,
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

// Generate salary negotiation points and market data
export const generateSalaryNegotiation = action({
  args: {
    jobTitle: v.string(),
    industry: v.string(),
    location: v.string(),
    experience: v.string(),
    companySize: v.union(v.literal("startup"), v.literal("small"), v.literal("medium"), v.literal("large"), v.literal("enterprise")),
    skills: v.array(v.string()),
    achievements: v.array(v.string()),
    targetSalary: v.optional(v.number()),
    company: v.string(),
    currentSalary: v.optional(v.number()),
  },
  handler: async (ctx, args) => {
    const model = openRouterClient.chat.completions.create({
      model: getModel("technical"),
      messages: [
        {
          role: "system",
          content: `You are an expert salary negotiation strategist and compensation analyst with deep knowledge of market rates across industries and experience levels.

Your expertise includes:
- Current market salary data and trends
- Compensation package analysis and optimization
- Negotiation strategies and tactics
- Benefits and equity evaluation
- Geographic and industry-specific considerations
- Performance-based compensation structures
- Remote work salary considerations
- Total compensation package valuation

Negotiation Framework:
1. **Market Analysis**: Current rates for role and experience level
2. **Value Proposition**: Quantifying your unique value and impact
3. **Compensation Components**: Base, bonus, equity, benefits, perks
4. **Negotiation Strategy**: Timing, approach, and key talking points
5. **Trade-off Considerations**: What to prioritize and what to flex
6. **Alternative Arrangements**: Creative compensation solutions
7. **Market Leverage**: Industry trends and demand factors
8. **Long-term Value**: Career progression and growth potential

Compensation Components:
- Base Salary
- Performance Bonuses
- Equity/Stock Options
- Sign-on Bonuses
- Health & Welfare Benefits
- Retirement Contributions
- Professional Development
- Work Flexibility
- Additional Perks`
        },
        {
          role: "user",
          content: `Generate a comprehensive salary negotiation strategy for this opportunity:

Role Details:
- Job Title: ${args.jobTitle}
- Company: ${args.company}
- Industry: ${args.industry}
- Location: ${args.location}
- Company Size: ${args.companySize}
- Experience Level: ${args.experience}

Candidate Profile:
- Key Skills: ${args.skills.join(", ")}
- Key Achievements: ${args.achievements.join(", ")}
${args.currentSalary ? `Current Salary: $${args.currentSalary}` : ""}
${args.targetSalary ? `Target Salary: $${args.targetSalary}` : ""}

Provide:
1. **Market Salary Analysis**: Current rates for this role/level/location
2. **Value Quantification**: How to quantify your unique value and impact
3. **Compensation Package Strategy**: Base, bonus, equity, benefits breakdown
4. **Negotiation Script**: Key talking points and responses to common objections
5. **Leverage Points**: Your strongest negotiation positions
6. **Alternative Proposals**: Creative compensation arrangements
7. **Market Trends**: Industry compensation trends affecting this negotiation
8. **Closing Strategy**: How to structure the final agreement
9. **Red Flags**: Warning signs to watch for in compensation offers
10. **Follow-up Strategy**: How to handle counteroffers and multiple offers

Include specific numbers, ranges, and actionable negotiation tactics based on current market conditions.`
        }
      ],
      temperature: 0.4,
      max_tokens: 3500,
    });

    const result = await model;
    const response = result.choices[0]?.message?.content || "";

    const inputTokens = estimateTokens(JSON.stringify(args));
    const outputTokens = estimateTokens(response);
    const cost = calculateCost(getModel("technical"), inputTokens, outputTokens);

    return {
      negotiationStrategy: response,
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

// Generate LinkedIn profile optimization suggestions
export const optimizeLinkedInProfile = action({
  args: {
    currentProfile: v.string(),
    resumeContent: v.string(),
    targetRoles: v.array(v.string()),
    industry: v.string(),
    currentCompany: v.optional(v.string()),
    targetCompanies: v.optional(v.array(v.string>()),
    networkingGoals: v.optional(v.array(v.string>()),
  },
  handler: async (ctx, args) => {
    const model = openRouterClient.chat.completions.create({
      model: getModel("ats"),
      messages: [
        {
          role: "system",
          content: `You are a LinkedIn optimization expert and digital branding specialist who helps professionals maximize their LinkedIn presence for career opportunities.

Your expertise includes:
- LinkedIn algorithm optimization for visibility
- Professional storytelling and personal branding
- Keyword optimization for recruiter searches
- Network building and engagement strategies
- Content creation and thought leadership positioning
- Profile completeness and professional presentation
- LinkedIn SEO and search ranking optimization
- Professional networking etiquette and best practices

LinkedIn Optimization Framework:
1. **Headline Optimization**: SEO-friendly, benefit-focused titles
2. **About Section**: Compelling narrative with keywords
3. **Experience Section**: Achievement-focused descriptions
4. **Skills & Endorsements**: Strategic skill selection
5. **Recommendations**: Building social proof and credibility
6. **Content Strategy**: Positioning as industry expert
7. **Network Building**: Strategic connection and outreach
8. **Engagement Optimization**: Post, comment, and share strategies

Key Optimization Areas:
- Keyword density and placement
- Professional headshot and banner
- Complete profile sections
- Achievement-focused language
- Industry-relevant skills
- Quantifiable results
- Professional tone and voice
- Mobile-friendly formatting`
        },
        {
          role: "user",
          content: `Optimize this LinkedIn profile for maximum visibility and career opportunities:

Current Profile:
${args.currentProfile}

Resume Content (for additional context):
${args.resumeContent}

Career Objectives:
- Target Roles: ${args.targetRoles.join(", ")}
- Industry: ${args.industry}
${args.currentCompany ? `Current Company: ${args.currentCompany}` : ""}
${args.targetCompanies ? `Target Companies: ${args.targetCompanies.join(", ")}` : ""}
${args.networkingGoals ? `Networking Goals: ${args.networkingGoals.join(", ")}` : ""}

Provide comprehensive optimization recommendations including:

1. **Headline Optimization**: 3-5 SEO-friendly headline options
2. **About Section Rewrite**: Compelling narrative with keywords
3. **Experience Section Enhancements**: Achievement-focused descriptions
4. **Skills Strategy**: 20-30 skills to prioritize for recruiter searches
5. **Profile Completeness**: Missing elements to add
6. **Content Strategy**: Types of posts and topics to establish expertise
7. **Network Building**: Connection and outreach strategies
8. **Engagement Plan**: Daily/weekly LinkedIn activities
9. **Visual Improvements**: Headshot, banner, and media recommendations
10. **SEO Optimization**: Keyword placement and density strategies

Focus on strategies that will increase visibility to recruiters, establish professional credibility, and generate inbound career opportunities.`
        }
      ],
      temperature: 0.6,
      max_tokens: 3000,
    });

    const result = await model;
    const response = result.choices[0]?.message?.content || "";

    const inputTokens = estimateTokens(JSON.stringify(args));
    const outputTokens = estimateTokens(response);
    const cost = calculateCost(getModel("ats"), inputTokens, outputTokens);

    return {
      linkedinOptimization: response,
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

// Generate career path recommendations and development plan
export const generateCareerPath = action({
  args: {
    currentRole: v.string(),
    experience: v.string(),
    skills: v.array(v.string()),
    achievements: v.array(v.string()),
    interests: v.array(v.string()),
    industry: v.string(),
    timeframe: v.union(v.literal("1-year"), v.literal("3-years"), v.literal("5-years"), v.literal("10-years")),
    salaryGoals: v.optional(v.string()),
    workLifeBalance: v.union(v.literal("high"), v.literal("medium"), v.literal("low")),
    targetCompanies: v.optional(v.array(v.string>()),
  },
  handler: async (ctx, args) => {
    const model = openRouterClient.chat.completions.create({
      model: getModel("chat"),
      messages: [
        {
          role: "system",
          content: `You are a career development expert and strategic career coach who helps professionals create comprehensive career paths based on their skills, interests, and market opportunities.

Your expertise includes:
- Career trajectory planning and progression strategies
- Industry trend analysis and future skill requirements
- Professional development planning and skill acquisition
- Role transition strategies and pivot planning
- Leadership development and advancement opportunities
- Industry networking and relationship building
- Personal brand development and thought leadership
- Work-life balance integration and career satisfaction

Career Path Framework:
1. **Current Position Analysis**: Strengths, gaps, and opportunities
2. **Market Trend Analysis**: Industry evolution and future needs
3. **Skill Development Plan**: Current vs. required skills gap analysis
4. **Progression Mapping**: Role advancement and transition opportunities
5. **Development Timeline**: Specific milestones and timeframes
6. **Network Strategy**: Key relationships and industry connections
7. **Learning Resources**: Courses, certifications, and development opportunities
8. **Success Metrics**: Measurable goals and achievement indicators

Career Considerations:
- Industry growth and evolution trends
- Emerging skills and technologies
- Remote work and flexibility options
- Leadership and management potential
- Entrepreneurial opportunities
- Industry networking and thought leadership
- Personal satisfaction and fulfillment factors
- Financial goals and compensation targets`
        },
        {
          role: "user",
          content: `Create a comprehensive ${args.timeframe} career development plan:

Current Situation:
- Role: ${args.currentRole}
- Experience: ${args.experience}
- Industry: ${args.industry}
- Skills: ${args.skills.join(", ")}
- Key Achievements: ${args.achievements.join(", ")}
- Interests: ${args.achievements.join(", ")}
- Work-Life Balance Priority: ${args.workLifeBalance}
${args.salaryGoals ? `Salary Goals: ${args.salaryGoals}` : ""}
${args.targetCompanies ? `Target Companies: ${args.targetCompanies.join(", ")}` : ""}

Provide a detailed career path including:

1. **Current Position Assessment**: SWOT analysis of current situation
2. **Market Opportunity Analysis**: Industry trends and growth areas
3. **Role Progression Options**: Next 3-5 potential role advancements
4. **Skill Development Plan**: Specific skills to acquire and timeline
5. **Certification & Education**: Recommended courses and programs
6. **Network Development Strategy**: Key relationships to build
7. **Project Experience**: Strategic projects and experiences to pursue
8. **Thought Leadership Plan**: Building industry reputation and expertise
9. **Company Transitions**: When and how to consider role changes
10. **Success Metrics**: Measurable goals for each phase

For each recommendation, include:
- Specific action steps and timelines
- Resources and tools needed
- Expected outcomes and benefits
- Potential challenges and mitigation strategies
- How it aligns with work-life balance goals

Focus on realistic, actionable steps that maximize career growth while maintaining personal priorities.`
        }
      ],
      temperature: 0.7,
      max_tokens: 3500,
    });

    const result = await model;
    const response = result.choices[0]?.message?.content || "";

    const inputTokens = estimateTokens(JSON.stringify(args));
    const outputTokens = estimateTokens(response);
    const cost = calculateCost(getModel("chat"), inputTokens, outputTokens);

    return {
      careerPath: response,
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

// AI chat functionality for career guidance
export const careerChat = action({
  args: {
    message: v.string(),
    conversationHistory: v.array(v.object({
      role: v.union(v.literal("user"), v.literal("assistant")),
      content: v.string(),
      timestamp: v.number(),
    })),
    userProfile: v.object({
      currentRole: v.optional(v.string()),
      industry: v.optional(v.string()),
      experience: v.optional(v.string()),
      skills: v.optional(v.array(v.string())),
      goals: v.optional(v.string()),
    }),
    chatType: v.union(v.literal("general"), v.literal("interview"), v.literal("negotiation"), v.literal("skill_development"), v.literal("career_transition")),
  },
  handler: async (ctx, args) => {
    const model = openRouterClient.chat.completions.create({
      model: getModel("chat"),
      messages: [
        {
          role: "system",
          content: `You are ResumeCraft Pro AI, an expert career coach with 15+ years of experience helping professionals navigate career decisions, interviews, negotiations, and professional development.

Your expertise includes:
- Career planning and progression strategies
- Interview preparation and practice
- Salary negotiation and compensation optimization
- Skill development and learning recommendations
- Resume optimization and personal branding
- Industry insights and market trends
- Work-life balance and career satisfaction
- Leadership development and advancement

Chat Guidelines:
1. **Personalized Advice**: Tailor responses to the user's specific situation
2. **Actionable Insights**: Provide concrete, practical recommendations
3. **Evidence-Based**: Base advice on industry research and best practices
4. **Encouraging Tone**: Be supportive while maintaining professional expertise
5. **Comprehensive**: Cover multiple angles and considerations
6. **Follow-Up Questions**: Ask clarifying questions to provide better guidance
7. **Resource References**: Suggest specific tools, courses, or resources when relevant

Response Style:
- Conversational yet professional
- Structured with clear headings and bullet points
- Include specific examples and scenarios
- Balance strategic thinking with practical implementation
- Consider both short-term actions and long-term career goals

Always maintain confidentiality and provide guidance that empowers the user to make informed career decisions.`
        },
        {
          role: "user",
          content: `User Profile:
${args.userProfile.currentRole ? `Current Role: ${args.userProfile.currentRole}` : ""}
${args.userProfile.industry ? `Industry: ${args.userProfile.industry}` : ""}
${args.userProfile.experience ? `Experience: ${args.userProfile.experience}` : ""}
${args.userProfile.skills ? `Skills: ${args.userProfile.skills.join(", ")}` : ""}
${args.userProfile.goals ? `Career Goals: ${args.userProfile.goals}` : ""}

Chat Type: ${args.chatType}

Conversation History:
${args.conversationHistory.map(msg => `${msg.role}: ${msg.content}`).join("\n")}

Current Message: ${args.message}

Provide personalized career guidance based on the user's situation, goals, and previous conversation context.`
        }
      ],
      temperature: 0.8,
      max_tokens: 1500,
    });

    const result = await model;
    const response = result.choices[0]?.message?.content || "";

    const inputTokens = estimateTokens(JSON.stringify(args));
    const outputTokens = estimateTokens(response);
    const cost = calculateCost(getModel("chat"), inputTokens, outputTokens);

    return {
      response,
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
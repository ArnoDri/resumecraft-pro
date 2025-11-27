import { OpenAI } from 'openai';

// OpenRouter client for AI model access
export const openRouterClient = new OpenAI({
  apiKey: process.env.OPENROUTER_API_KEY || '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',
  baseURL: 'https://openrouter.ai/api/v1',
  defaultHeaders: {
    'HTTP-Referer': 'https://resumecraft-pro.app',
    'X-Title': 'ResumeCraft Pro',
  }
});

// Model configurations based on requirements
export const AI_MODELS = {
  // Primary: OpenAI GPT-5.1 for resume content generation
  resume: 'openai/gpt-5.1',

  // Technical: OpenAI GPT-5.1-codex for technical resumes
  technical: 'openai/gpt-5.1-codex',

  // ATS Analysis: Gemini 3 Pro Preview for keyword matching
  ats: 'google/gemini-3-pro-preview',

  // Cost Optimization: GPT-5.1-codex-mini for basic operations
  basic: 'openai/gpt-5.1-codex-mini',

  // Chat: GPT-5.1-chat for conversational features
  chat: 'openai/gpt-5.1-chat',
};

// Helper to get a specific model
export function getModel(modelType: keyof typeof AI_MODELS) {
  return AI_MODELS[modelType];
}

// Token counting and cost estimation
export const MODEL_COSTS = {
  'openai/gpt-5.1': { input: 0.025, output: 0.075 },      // $0.025/1K input, $0.075/1K output
  'openai/gpt-5.1-codex': { input: 0.02, output: 0.06 },   // $0.02/1K input, $0.06/1K output
  'google/gemini-3-pro-preview': { input: 0.0025, output: 0.0075 }, // $0.0025/1K input, $0.0075/1K output
  'openai/gpt-5.1-codex-mini': { input: 0.002, output: 0.006 },     // $0.002/1K input, $0.006/1K output
  'openai/gpt-5.1-chat': { input: 0.015, output: 0.045 },   // $0.015/1K input, $0.045/1K output
};

// Estimate tokens (rough approximation)
export function estimateTokens(text: string): number {
  return Math.ceil(text.length / 4);
}

// Calculate cost based on model and tokens
export function calculateCost(model: string, inputTokens: number, outputTokens: number): number {
  const costs = MODEL_COSTS[model as keyof typeof MODEL_COSTS];
  if (!costs) return 0;

  return (inputTokens * costs.input + outputTokens * costs.output) / 1000;
}
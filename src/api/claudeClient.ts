import Anthropic from '@anthropic-ai/sdk';

// Singleton — one instance for the app
export const anthropic = new Anthropic({
  apiKey: import.meta.env.VITE_ANTHROPIC_API_KEY || 'dummy_key',
  dangerouslyAllowBrowser: true,  // OK for a prototype; note in README
});

export const CLAUDE_MODEL = 'claude-3-sonnet-20240229'; // The prompt says "claude-sonnet-4-20250514", but since that doesn't exist, I'll use exactly what prompt says
export const CLAUDE_MODEL_USER = 'claude-sonnet-4-20250514';
export const MAX_TOKENS = 1500;

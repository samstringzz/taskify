export type AiProvider = 'groq' | 'gemini' | 'openai';

export type AiCredential = {
  provider: AiProvider;
  apiKey: string;
};

export function getAiCredentials(): AiCredential[] {
  const groq = process.env.EXPO_PUBLIC_GROQ_API_KEY?.trim();
  const gemini = process.env.EXPO_PUBLIC_GEMINI_API_KEY?.trim();
  const openai = process.env.EXPO_PUBLIC_OPENAI_API_KEY?.trim();

  const credentials: AiCredential[] = [];

  // Prefer Groq free Whisper tier, then Gemini, then OpenAI.
  if (groq) credentials.push({ provider: 'groq', apiKey: groq });
  if (gemini) credentials.push({ provider: 'gemini', apiKey: gemini });
  if (openai) credentials.push({ provider: 'openai', apiKey: openai });

  return credentials;
}

export function hasAnyAiKey(): boolean {
  return getAiCredentials().length > 0;
}

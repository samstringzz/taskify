import { getAiCredentials, type AiProvider } from '@/services/aiKeys';
import { geminiGenerate } from '@/services/gemini';

const CONNECTORS = [
  /\s+and\s+then\s+/gi,
  /\s+then\s+/gi,
  /\s+also\s+/gi,
  /\s+as\s+well\s+as\s+/gi,
  /\s*,\s*and\s+/gi,
  /\s+and\s+/gi,
  /\s*;\s*/g,
  /\n+/g,
];

function capitalize(text: string): string {
  const trimmed = text.trim();
  if (!trimmed) return '';
  return trimmed.charAt(0).toUpperCase() + trimmed.slice(1);
}

export function splitTasksLocally(transcript: string): string[] {
  let text = transcript.trim();
  if (!text) return [];

  text = text.replace(/(?:^|\n)\s*(?:\d+[.)]\s*|[-•*]\s*)/g, '\n');

  let parts = [text];
  for (const pattern of CONNECTORS) {
    parts = parts.flatMap((part) => part.split(pattern));
  }

  return parts
    .map(capitalize)
    .map((p) => p.replace(/[.!?]+$/, '').trim())
    .filter((p) => p.length > 0);
}

function parseTitles(content: string): string[] {
  const jsonMatch = content.match(/\[[\s\S]*\]/);
  if (!jsonMatch) return [];

  const parsed = JSON.parse(jsonMatch[0]) as unknown;
  if (!Array.isArray(parsed)) return [];

  return parsed
    .filter((item): item is string => typeof item === 'string')
    .map((t) => capitalize(t))
    .filter((t) => t.length > 0);
}

async function splitWithGemini(transcript: string, apiKey: string): Promise<string[]> {
  const content = await geminiGenerate(apiKey, [
    {
      text:
        'Split this spoken to-do dictation into separate task titles. ' +
        'Return ONLY a JSON array of short task title strings. ' +
        'If there is only one task, return an array with one item. ' +
        'Do not include numbering or commentary.\n\n' +
        transcript,
    },
  ]);
  return parseTitles(content);
}

async function splitOpenAICompatible(
  transcript: string,
  apiKey: string,
  options: { endpoint: string; model: string },
): Promise<string[]> {
  const response = await fetch(options.endpoint, {
    method: 'POST',
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json',
    },
    body: JSON.stringify({
      model: options.model,
      temperature: 0,
      messages: [
        {
          role: 'system',
          content:
            'You split spoken to-do dictation into separate task titles. ' +
            'Return ONLY a JSON array of short task title strings. ' +
            'If there is only one task, return an array with one item. ' +
            'Do not include numbering or commentary.',
        },
        {
          role: 'user',
          content: transcript,
        },
      ],
    }),
  });

  if (!response.ok) {
    throw new Error(`Split failed (${response.status}).`);
  }

  const data = (await response.json()) as {
    choices?: { message?: { content?: string } }[];
  };
  return parseTitles(data.choices?.[0]?.message?.content?.trim() ?? '');
}

async function splitWithProvider(
  provider: AiProvider,
  transcript: string,
  apiKey: string,
): Promise<string[]> {
  switch (provider) {
    case 'groq':
      return splitOpenAICompatible(transcript, apiKey, {
        endpoint: 'https://api.groq.com/openai/v1/chat/completions',
        model: 'llama-3.1-8b-instant',
      });
    case 'openai':
      return splitOpenAICompatible(transcript, apiKey, {
        endpoint: 'https://api.openai.com/v1/chat/completions',
        model: 'gpt-4o-mini',
      });
    case 'gemini':
      return splitWithGemini(transcript, apiKey);
  }
}

export async function splitTasksWithAI(transcript: string): Promise<string[]> {
  const local = splitTasksLocally(transcript);
  if (!transcript.trim()) return local;

  const credentials = getAiCredentials();
  if (credentials.length === 0) return local;

  for (const { provider, apiKey } of credentials) {
    try {
      const titles = await splitWithProvider(provider, transcript, apiKey);
      if (titles.length > 0) return titles;
    } catch (error) {
      console.warn(`[split] ${provider} failed:`, error);
    }
  }

  return local;
}

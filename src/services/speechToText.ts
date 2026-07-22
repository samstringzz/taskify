import * as FileSystem from 'expo-file-system/legacy';

import { getAiCredentials, hasAnyAiKey, type AiProvider } from '@/services/aiKeys';
import { geminiGenerate } from '@/services/gemini';

export class SpeechToTextError extends Error {
  constructor(message: string) {
    super(message);
    this.name = 'SpeechToTextError';
    Object.setPrototypeOf(this, SpeechToTextError.prototype);
  }
}

function getMimeType(uri: string): string {
  const clean = uri.split('?')[0] ?? uri;
  const ext = (clean.includes('.') ? clean.split('.').pop() : 'm4a')?.toLowerCase() || 'm4a';

  switch (ext) {
    case 'wav':
      return 'audio/wav';
    case 'mp3':
      return 'audio/mpeg';
    case 'webm':
      return 'audio/webm';
    case 'caf':
      return 'audio/x-caf';
    case '3gp':
      return 'audio/3gpp';
    case 'ogg':
      return 'audio/ogg';
    case 'flac':
      return 'audio/flac';
    case 'aac':
      return 'audio/aac';
    default:
      return 'audio/mp4';
  }
}

function getUploadMeta(uri: string): { name: string; mimeType: string } {
  const clean = uri.split('?')[0] ?? uri;
  const ext = (clean.includes('.') ? clean.split('.').pop() : 'm4a')?.toLowerCase() || 'm4a';

  switch (ext) {
    case 'wav':
      return { name: 'voice.wav', mimeType: 'audio/wav' };
    case 'mp3':
      return { name: 'voice.mp3', mimeType: 'audio/mpeg' };
    case 'webm':
      return { name: 'voice.webm', mimeType: 'audio/webm' };
    case 'caf':
      return { name: 'voice.caf', mimeType: 'audio/x-caf' };
    case '3gp':
      return { name: 'voice.3gp', mimeType: 'audio/3gpp' };
    default:
      return { name: 'voice.m4a', mimeType: 'audio/m4a' };
  }
}

async function transcribeWithGemini(uri: string, apiKey: string): Promise<string> {
  const base64 = await FileSystem.readAsStringAsync(uri, {
    encoding: FileSystem.EncodingType.Base64,
  });

  if (!base64) {
    throw new Error('Recording was empty.');
  }

  const text = await geminiGenerate(apiKey, [
    {
      text:
        'Transcribe this spoken audio to plain text. ' +
        'Return only the transcript with no quotes, labels, or commentary.',
    },
    {
      inline_data: {
        mime_type: getMimeType(uri),
        data: base64,
      },
    },
  ]);

  return text.replace(/^["']|["']$/g, '').trim();
}

async function transcribeOpenAICompatible(
  uri: string,
  apiKey: string,
  options: { endpoint: string; model: string; label: string },
): Promise<string> {
  const meta = getUploadMeta(uri);
  const uploaded = await FileSystem.uploadAsync(options.endpoint, uri, {
    httpMethod: 'POST',
    uploadType: FileSystem.FileSystemUploadType.MULTIPART,
    fieldName: 'file',
    mimeType: meta.mimeType,
    headers: {
      Authorization: `Bearer ${apiKey}`,
    },
    parameters: {
      model: options.model,
      language: 'en',
    },
  });

  if (uploaded.status < 200 || uploaded.status >= 300) {
    let detail = uploaded.body;
    try {
      const parsed = JSON.parse(uploaded.body) as { error?: { message?: string } };
      detail = parsed.error?.message || uploaded.body;
    } catch {
    }
    throw new Error(detail || `${options.label} transcription failed (${uploaded.status}).`);
  }

  const data = JSON.parse(uploaded.body) as { text?: string };
  return data.text?.trim() ?? '';
}

async function transcribeWithProvider(
  provider: AiProvider,
  uri: string,
  apiKey: string,
): Promise<string> {
  switch (provider) {
    case 'groq':
      return transcribeOpenAICompatible(uri, apiKey, {
        endpoint: 'https://api.groq.com/openai/v1/audio/transcriptions',
        model: 'whisper-large-v3-turbo',
        label: 'Groq',
      });
    case 'openai':
      return transcribeOpenAICompatible(uri, apiKey, {
        endpoint: 'https://api.openai.com/v1/audio/transcriptions',
        model: 'whisper-1',
        label: 'OpenAI',
      });
    case 'gemini':
      return transcribeWithGemini(uri, apiKey);
  }
}

export type TranscriptionResult = {
  text: string;
  provider: AiProvider | 'demo';
};

export async function transcribeAudio(uri: string): Promise<TranscriptionResult> {
  const credentials = getAiCredentials();

  if (credentials.length === 0) {
    return { text: await demoTranscribe(), provider: 'demo' };
  }

  const errors: string[] = [];

  for (const { provider, apiKey } of credentials) {
    try {
      const text = await transcribeWithProvider(provider, uri, apiKey);
      if (!text) {
        throw new Error('No speech detected.');
      }
      return { text, provider };
    } catch (error) {
      const detail = error instanceof Error ? error.message : 'Unknown error';
      console.warn(`[voice] ${provider} failed:`, detail);
      // Keep alerts short — full quota payloads are huge.
      const short = detail.split(/https?:\/\//)[0]?.trim() || detail;
      errors.push(`${provider}: ${short.slice(0, 160)}`);
    }
  }

  throw new SpeechToTextError(
    `All speech providers failed.\n${errors.join('\n')}\n\nAdd a free Groq key: https://console.groq.com/keys`,
  );
}

export async function demoTranscribe(): Promise<string> {
  await new Promise((resolve) => setTimeout(resolve, 800));
  return 'Buy groceries and call mom';
}

export function voiceErrorMessage(error: unknown): string {
  if (error instanceof SpeechToTextError) return error.message;
  if (error instanceof Error && error.message) return error.message;
  return 'Something went wrong while processing voice input.';
}

export async function cleanupRecording(uri: string): Promise<void> {
  try {
    const info = await FileSystem.getInfoAsync(uri);
    if (info.exists) {
      await FileSystem.deleteAsync(uri, { idempotent: true });
    }
  } catch {
  }
}

export { hasAnyAiKey };

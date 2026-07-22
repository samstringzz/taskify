import { requireNativeModule } from 'expo-modules-core';
import { useCallback, useRef, useState } from 'react';
import { Alert } from 'react-native';

import { useTasks } from '@/context/TaskContext';
import { demoTranscribe, voiceErrorMessage } from '@/services/speechToText';

import {
  createTasksFromTranscript,
  usePulse,
  VoiceFabShell,
  type VoiceState,
} from './voiceFabShared';

function hasExpoAudio(): boolean {
  try {
    requireNativeModule('ExpoAudio');
    return true;
  } catch {
    return false;
  }
}

function DemoVoiceFab() {
  const { addTasks } = useTasks();
  const [state, setState] = useState<VoiceState>('idle');
  const [hint, setHint] = useState<string | null>(null);
  const busyRef = useRef(false);
  const pulse = usePulse(state === 'listening');

  const onPress = useCallback(async () => {
    if (busyRef.current || state === 'processing') return;
    busyRef.current = true;

    setState('listening');
    setHint('Demo listening…');
    await new Promise((resolve) => setTimeout(resolve, 900));

    setState('processing');
    setHint('Transcribing…');

    try {
      const transcript = await demoTranscribe();
      const message = await createTasksFromTranscript(transcript, addTasks);
      setHint(message);
    } catch (error) {
      console.warn('Voice input failed:', error);
      Alert.alert('Voice input failed', voiceErrorMessage(error));
      setHint(null);
    } finally {
      busyRef.current = false;
      setState('idle');
      setTimeout(() => setHint(null), 4000);
    }
  }, [addTasks, state]);

  return <VoiceFabShell state={state} hint={hint} onPress={() => void onPress()} pulse={pulse} />;
}

export function VoiceFab() {
  if (!hasExpoAudio()) {
    return <DemoVoiceFab />;
  }

  // Lazy require so a missing native module never crashes screens on import.
  // eslint-disable-next-line @typescript-eslint/no-require-imports
  const { NativeVoiceFab } = require('./NativeVoiceFab') as typeof import('./NativeVoiceFab');
  return <NativeVoiceFab />;
}

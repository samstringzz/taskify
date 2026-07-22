import {
  RecordingPresets,
  requestRecordingPermissionsAsync,
  setAudioModeAsync,
  useAudioRecorder,
  useAudioRecorderState,
} from 'expo-audio';
import { useCallback, useState } from 'react';
import { Alert } from 'react-native';

import { useTasks } from '@/context/TaskContext';
import {
  cleanupRecording,
  demoTranscribe,
  hasAnyAiKey,
  transcribeAudio,
  voiceErrorMessage,
} from '@/services/speechToText';

import {
  createTasksFromTranscript,
  usePulse,
  VoiceFabShell,
  type VoiceState,
} from './voiceFabShared';

export function NativeVoiceFab() {
  const { addTasks } = useTasks();
  const audioRecorder = useAudioRecorder(RecordingPresets.HIGH_QUALITY);
  const recorderState = useAudioRecorderState(audioRecorder);
  const [state, setState] = useState<VoiceState>('idle');
  const [hint, setHint] = useState<string | null>(null);
  const pulse = usePulse(state === 'listening');

  const stopAndProcess = useCallback(async () => {
    setState('processing');
    setHint('Transcribing…');

    let uri: string | null = null;
    try {
      await audioRecorder.stop();
      const status = audioRecorder.getStatus();
      uri = audioRecorder.uri ?? status.url ?? null;

      await setAudioModeAsync({
        allowsRecording: false,
        playsInSilentMode: true,
      });

      let transcript: string;
      let providerLabel = '';

      if (uri && hasAnyAiKey()) {
        const result = await transcribeAudio(uri);
        transcript = result.text;
        providerLabel = result.provider;
        setHint(`Transcribed via ${providerLabel}…`);
      } else if (!hasAnyAiKey()) {
        transcript = await demoTranscribe();
        setHint('Demo mode (no API key)');
      } else {
        throw new Error('Recording finished but no audio file was produced. Try again.');
      }

      const message = await createTasksFromTranscript(transcript, addTasks);
      setHint(providerLabel ? `${message} (${providerLabel})` : message);
    } catch (error) {
      console.warn('Voice input failed:', error);
      Alert.alert('Voice input failed', voiceErrorMessage(error));
      setHint(null);
    } finally {
      if (uri) await cleanupRecording(uri);
      setState('idle');
      setTimeout(() => setHint(null), 4000);
    }
  }, [addTasks, audioRecorder]);

  const startListening = useCallback(async () => {
    try {
      const permission = await requestRecordingPermissionsAsync();
      if (!permission.granted) {
        Alert.alert(
          'Microphone required',
          'Please allow microphone access to use voice input.',
        );
        return;
      }

      await setAudioModeAsync({
        allowsRecording: true,
        playsInSilentMode: true,
      });

      await audioRecorder.prepareToRecordAsync();
      audioRecorder.record();
      setState('listening');
      setHint('Listening… tap again to stop');
    } catch (error) {
      console.warn('Could not start recording:', error);
      Alert.alert('Could not start recording', voiceErrorMessage(error));
      setState('idle');
      setHint(null);
    }
  }, [audioRecorder]);

  const onPress = useCallback(() => {
    if (state === 'processing') return;
    if (state === 'listening' || recorderState.isRecording) {
      void stopAndProcess();
      return;
    }
    void startListening();
  }, [state, recorderState.isRecording, startListening, stopAndProcess]);

  return <VoiceFabShell state={state} hint={hint} onPress={onPress} pulse={pulse} />;
}

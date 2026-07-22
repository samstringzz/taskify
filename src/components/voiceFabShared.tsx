import { useEffect, useRef } from 'react';
import { ActivityIndicator, Animated, Pressable, StyleSheet, Text, View } from 'react-native';

import { Colors } from '@/constants/theme';
import { useAppTheme } from '@/context/ThemeContext';
import { SpeechToTextError } from '@/services/speechToText';
import { splitTasksWithAI } from '@/services/splitTasks';

export type VoiceState = 'idle' | 'listening' | 'processing';

export async function createTasksFromTranscript(
  transcript: string,
  addTasks: (titles: string[]) => Promise<{ title: string }[]>,
): Promise<string> {
  const titles = await splitTasksWithAI(transcript);
  const created = await addTasks(titles);

  if (created.length === 0) {
    throw new SpeechToTextError('Could not detect any tasks in your speech.');
  }

  return created.length === 1
    ? `Added: ${created[0].title}`
    : `Added ${created.length} tasks from voice`;
}

export function usePulse(active: boolean) {
  const pulse = useRef(new Animated.Value(1)).current;

  useEffect(() => {
    if (!active) {
      pulse.setValue(1);
      return;
    }
    const loop = Animated.loop(
      Animated.sequence([
        Animated.timing(pulse, { toValue: 1.12, duration: 500, useNativeDriver: true }),
        Animated.timing(pulse, { toValue: 1, duration: 500, useNativeDriver: true }),
      ]),
    );
    loop.start();
    return () => loop.stop();
  }, [active, pulse]);

  return pulse;
}

export function VoiceFabShell({
  state,
  hint,
  onPress,
  pulse,
}: {
  state: VoiceState;
  hint: string | null;
  onPress: () => void;
  pulse: Animated.Value;
}) {
  const { scheme } = useAppTheme();
  const colors = Colors[scheme];
  const bg =
    state === 'listening' || state === 'processing' ? colors.fabListening : colors.fab;

  return (
    <View style={styles.wrap} pointerEvents="box-none">
      {hint ? (
        <View style={[styles.hint, { backgroundColor: colors.surface, borderColor: colors.border }]}>
          <Text style={[styles.hintText, { color: colors.text }]} numberOfLines={2}>
            {hint}
          </Text>
        </View>
      ) : null}

      <Animated.View style={{ transform: [{ scale: pulse }] }}>
        <Pressable
          onPress={onPress}
          style={[styles.fab, { backgroundColor: bg }]}
          accessibilityLabel={
            state === 'listening' ? 'Stop voice input' : 'Start voice input'
          }
          accessibilityRole="button">
          {state === 'processing' ? (
            <ActivityIndicator color="#fff" />
          ) : (
            <Text style={styles.fabLabel}>{state === 'listening' ? '⏹' : '🎤'}</Text>
          )}
        </Pressable>
      </Animated.View>
    </View>
  );
}

const styles = StyleSheet.create({
  wrap: {
    position: 'absolute',
    right: 20,
    bottom: 24,
    alignItems: 'flex-end',
    gap: 10,
  },
  hint: {
    maxWidth: 220,
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 10,
    borderWidth: 1,
  },
  hintText: {
    fontSize: 13,
    fontWeight: '500',
  },
  fab: {
    width: 60,
    height: 60,
    borderRadius: 30,
    alignItems: 'center',
    justifyContent: 'center',
    elevation: 4,
    shadowColor: '#000',
    shadowOpacity: 0.2,
    shadowRadius: 6,
    shadowOffset: { width: 0, height: 3 },
  },
  fabLabel: {
    fontSize: 24,
  },
});

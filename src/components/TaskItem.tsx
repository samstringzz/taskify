import { Pressable, StyleSheet, Text, View } from 'react-native';

import { Colors } from '@/constants/theme';
import { useAppTheme } from '@/context/ThemeContext';
import type { Task } from '@/types/task';

interface TaskItemProps {
  task: Task;
  onToggle: (id: string) => void;
  onDelete: (id: string) => void;
}

function formatDueDate(dueDate?: string): string | null {
  if (!dueDate) return null;
  const date = new Date(`${dueDate}T12:00:00`);
  if (Number.isNaN(date.getTime())) return dueDate;
  return date.toLocaleDateString(undefined, {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function TaskItem({ task, onToggle, onDelete }: TaskItemProps) {
  const { scheme } = useAppTheme();
  const colors = Colors[scheme];
  const dueLabel = formatDueDate(task.dueDate);
  const isOverdue =
    !!task.dueDate && !task.completed && task.dueDate < new Date().toISOString().slice(0, 10);

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: colors.surface,
          borderColor: colors.border,
          opacity: task.completed ? 0.72 : 1,
        },
      ]}>
      <Pressable
        onPress={() => onToggle(task.id)}
        style={styles.main}
        accessibilityRole="checkbox"
        accessibilityState={{ checked: task.completed }}
        hitSlop={4}>
        <View
          style={[
            styles.checkbox,
            {
              borderColor: task.completed ? colors.success : colors.border,
              backgroundColor: task.completed ? colors.success : 'transparent',
            },
          ]}>
          {task.completed ? <Text style={styles.checkMark}>✓</Text> : null}
        </View>

        <View style={styles.content}>
          <Text
            style={[
              styles.title,
              {
                color: task.completed ? colors.completed : colors.text,
                textDecorationLine: task.completed ? 'line-through' : 'none',
              },
            ]}
            numberOfLines={2}>
            {task.title}
          </Text>

          {task.description ? (
            <Text style={[styles.description, { color: colors.textSecondary }]} numberOfLines={2}>
              {task.description}
            </Text>
          ) : null}

          {dueLabel ? (
            <Text
              style={[
                styles.due,
                { color: isOverdue ? colors.danger : colors.textSecondary },
              ]}>
              Due {dueLabel}
            </Text>
          ) : null}
        </View>
      </Pressable>

      <Pressable
        onPress={() => onDelete(task.id)}
        style={[styles.deleteBtn, { backgroundColor: colors.primaryMuted }]}
        accessibilityLabel={`Delete ${task.title}`}
        hitSlop={8}>
        <Text style={[styles.deleteText, { color: colors.danger }]}>Delete</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    borderWidth: 1,
    borderRadius: 14,
    padding: 14,
    marginBottom: 10,
    gap: 10,
  },
  main: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 7,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 2,
  },
  checkMark: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '700',
    lineHeight: 16,
  },
  content: {
    flex: 1,
    gap: 4,
  },
  title: {
    fontSize: 16,
    fontWeight: '600',
    lineHeight: 22,
  },
  description: {
    fontSize: 14,
    lineHeight: 20,
  },
  due: {
    fontSize: 12,
    fontWeight: '600',
    marginTop: 2,
  },
  deleteBtn: {
    alignSelf: 'flex-end',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 8,
  },
  deleteText: {
    fontSize: 13,
    fontWeight: '600',
  },
});

import DateTimePicker, {
  type DateTimePickerEvent,
} from '@react-native-community/datetimepicker';
import { useRouter } from 'expo-router';
import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Colors } from '@/constants/theme';
import { useAppTheme } from '@/context/ThemeContext';
import { useTasks } from '@/context/TaskContext';

function toIsoDate(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

function formatDisplayDate(date: Date): string {
  return date.toLocaleDateString(undefined, {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export default function AddTaskScreen() {
  const router = useRouter();
  const { scheme } = useAppTheme();
  const colors = Colors[scheme];
  const { addTask } = useTasks();

  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [dueDate, setDueDate] = useState<Date | null>(null);
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [saving, setSaving] = useState(false);
  const [titleError, setTitleError] = useState<string | null>(null);

  const onDueDateChange = (event: DateTimePickerEvent, selected?: Date) => {
    if (Platform.OS === 'android') {
      setShowDatePicker(false);
      if (event.type === 'dismissed') return;
    }
    if (selected) {
      setDueDate(selected);
    }
  };

  const onSubmit = async () => {
    const trimmed = title.trim();
    if (!trimmed) {
      setTitleError('Task title is required.');
      return;
    }

    setSaving(true);
    try {
      const created = await addTask({
        title: trimmed,
        description,
        dueDate: dueDate ? toIsoDate(dueDate) : undefined,
      });
      if (!created) {
        setTitleError('Task title is required.');
        return;
      }
      setTitle('');
      setDescription('');
      setDueDate(null);
      setShowDatePicker(false);
      setTitleError(null);
      router.navigate('/');
    } finally {
      setSaving(false);
    }
  };

  const inputStyle = [
    styles.input,
    {
      backgroundColor: colors.input,
      borderColor: colors.border,
      color: colors.text,
    },
  ];

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]} edges={['top']}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          contentContainerStyle={styles.content}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}>
          <Text style={[styles.heading, { color: colors.text }]}>Add Task</Text>
          <Text style={[styles.subheading, { color: colors.textSecondary }]}>
            Give it a clear title. Description and due date are optional.
          </Text>

          <View style={styles.field}>
            <Text style={[styles.label, { color: colors.text }]}>Title *</Text>
            <TextInput
              value={title}
              onChangeText={(text) => {
                setTitle(text);
                if (titleError) setTitleError(null);
              }}
              placeholder="e.g. Buy groceries"
              placeholderTextColor={colors.textSecondary}
              style={[
                ...inputStyle,
                titleError ? { borderColor: colors.danger } : null,
              ]}
              maxLength={120}
              returnKeyType="next"
            />
            {titleError ? (
              <Text style={[styles.error, { color: colors.danger }]}>{titleError}</Text>
            ) : null}
          </View>

          <View style={styles.field}>
            <Text style={[styles.label, { color: colors.text }]}>Description</Text>
            <TextInput
              value={description}
              onChangeText={setDescription}
              placeholder="Optional details…"
              placeholderTextColor={colors.textSecondary}
              style={[...inputStyle, styles.multiline]}
              multiline
              numberOfLines={4}
              textAlignVertical="top"
              maxLength={500}
            />
          </View>

          <View style={styles.field}>
            <Text style={[styles.label, { color: colors.text }]}>Due date</Text>
            <View style={styles.dateRow}>
              <Pressable
                onPress={() => {
                  if (!dueDate) setDueDate(new Date());
                  setShowDatePicker((open) => !open);
                }}
                style={[
                  styles.dateButton,
                  {
                    backgroundColor: colors.input,
                    borderColor: colors.border,
                  },
                ]}>
                <Text
                  style={{
                    color: dueDate ? colors.text : colors.textSecondary,
                    fontSize: 16,
                  }}>
                  {dueDate ? formatDisplayDate(dueDate) : 'Select a date (optional)'}
                </Text>
              </Pressable>
              {dueDate ? (
                <Pressable
                  onPress={() => {
                    setDueDate(null);
                    setShowDatePicker(false);
                  }}
                  style={[styles.clearBtn, { backgroundColor: colors.primaryMuted }]}
                  accessibilityLabel="Clear due date">
                  <Text style={[styles.clearText, { color: colors.primary }]}>Clear</Text>
                </Pressable>
              ) : null}
            </View>

            {showDatePicker ? (
              <DateTimePicker
                value={dueDate ?? new Date()}
                mode="date"
                display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                onChange={onDueDateChange}
                minimumDate={new Date(2000, 0, 1)}
                themeVariant={scheme}
              />
            ) : null}
          </View>

          <Pressable
            onPress={() => {
              void onSubmit();
            }}
            disabled={saving}
            style={[
              styles.submit,
              { backgroundColor: colors.primary, opacity: saving ? 0.7 : 1 },
            ]}>
            <Text style={styles.submitText}>{saving ? 'Saving…' : 'Save Task'}</Text>
          </Pressable>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },
  flex: {
    flex: 1,
  },
  content: {
    padding: 20,
    paddingBottom: 100,
    gap: 16,
  },
  heading: {
    fontSize: 28,
    fontWeight: '800',
    letterSpacing: -0.4,
  },
  subheading: {
    fontSize: 15,
    lineHeight: 22,
    marginBottom: 8,
  },
  field: {
    gap: 8,
  },
  label: {
    fontSize: 14,
    fontWeight: '700',
  },
  input: {
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 16,
  },
  multiline: {
    minHeight: 110,
  },
  error: {
    fontSize: 13,
    fontWeight: '500',
  },
  dateRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  dateButton: {
    flex: 1,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: 14,
  },
  clearBtn: {
    paddingHorizontal: 12,
    paddingVertical: 14,
    borderRadius: 12,
  },
  clearText: {
    fontWeight: '700',
    fontSize: 13,
  },
  submit: {
    marginTop: 8,
    borderRadius: 14,
    paddingVertical: 16,
    alignItems: 'center',
  },
  submitText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '700',
  },
});

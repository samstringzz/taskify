import { SymbolView } from 'expo-symbols';
import { useCallback } from 'react';
import { Alert, FlatList, Pressable, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { EmptyState } from '@/components/EmptyState';
import { TaskItem } from '@/components/TaskItem';
import { TaskToolbar } from '@/components/TaskToolbar';
import { Colors } from '@/constants/theme';
import { useAppTheme } from '@/context/ThemeContext';
import { useTasks } from '@/context/TaskContext';

export default function TaskListScreen() {
  const { scheme, toggleLightDark } = useAppTheme();
  const colors = Colors[scheme];
  const {
    visibleTasks,
    tasks,
    isLoading,
    filter,
    searchQuery,
    setFilter,
    setSearchQuery,
    toggleTask,
    deleteTask,
  } = useTasks();

  const handleDelete = useCallback(
    (id: string) => {
      const task = tasks.find((t) => t.id === id);
      Alert.alert('Delete task?', task?.title ?? 'This task will be removed.', [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Delete',
          style: 'destructive',
          onPress: () => {
            void deleteTask(id);
          },
        },
      ]);
    },
    [deleteTask, tasks],
  );

  const emptyTitle =
    tasks.length === 0
      ? 'No tasks yet'
      : filter !== 'all'
        ? `No ${filter} tasks`
        : 'No matches';

  const emptyMessage =
    tasks.length === 0
      ? 'Add a task from the Add tab, or tap the mic to dictate one.'
      : 'Try another filter or search term.';

  return (
    <SafeAreaView style={[styles.safe, { backgroundColor: colors.background }]} edges={['top']}>
      <View style={styles.header}>
        <View style={styles.headerText}>
          <Text style={[styles.brand, { color: colors.primary }]}>Taskly</Text>
          <Text style={[styles.subtitle, { color: colors.textSecondary }]}>
            {tasks.filter((t) => !t.completed).length} active · {tasks.length} total
          </Text>
        </View>
        <Pressable
          onPress={toggleLightDark}
          style={[styles.themeBtn, { backgroundColor: colors.primaryMuted }]}
          accessibilityLabel="Toggle light or dark theme"
          hitSlop={8}>
          <SymbolView
            name={
              scheme === 'dark'
                ? { ios: 'sun.max.fill', android: 'sunny', web: 'sunny' }
                : { ios: 'moon.fill', android: 'dark_mode', web: 'dark_mode' }
            }
            size={20}
            tintColor={colors.primary}
            weight="semibold"
          />
        </Pressable>
      </View>

      <View style={styles.body}>
        <TaskToolbar
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          filter={filter}
          onFilterChange={setFilter}
        />

        {isLoading || visibleTasks.length === 0 ? (
          <EmptyState title={emptyTitle} message={emptyMessage} loading={isLoading} />
        ) : (
          <FlatList
            data={visibleTasks}
            keyExtractor={(item) => item.id}
            renderItem={({ item }) => (
              <TaskItem task={item} onToggle={toggleTask} onDelete={handleDelete} />
            )}
            contentContainerStyle={styles.list}
            showsVerticalScrollIndicator={false}
          />
        )}
      </View>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 8,
    paddingBottom: 4,
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 12,
  },
  headerText: {
    flex: 1,
    gap: 2,
  },
  brand: {
    fontSize: 30,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 14,
    fontWeight: '500',
  },
  themeBtn: {
    width: 40,
    height: 40,
    borderRadius: 12,
    marginTop: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  body: {
    flex: 1,
    paddingHorizontal: 20,
    paddingTop: 12,
  },
  list: {
    paddingBottom: 100,
  },
});

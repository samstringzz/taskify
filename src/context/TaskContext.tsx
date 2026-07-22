import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';

import { loadTasks, saveTasks } from '@/services/storage';
import type { CreateTaskInput, Task, TaskFilter } from '@/types/task';

function createId(): string {
  return `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 9)}`;
}

interface TaskContextValue {
  tasks: Task[];
  isLoading: boolean;
  filter: TaskFilter;
  searchQuery: string;
  setFilter: (filter: TaskFilter) => void;
  setSearchQuery: (query: string) => void;
  visibleTasks: Task[];
  addTask: (input: CreateTaskInput) => Promise<Task | null>;
  addTasks: (titles: string[]) => Promise<Task[]>;
  toggleTask: (id: string) => Promise<void>;
  deleteTask: (id: string) => Promise<void>;
  updateTask: (id: string, patch: Partial<CreateTaskInput & { completed: boolean }>) => Promise<void>;
}

const TaskContext = createContext<TaskContextValue | null>(null);

function sortTasks(tasks: Task[]): Task[] {
  return [...tasks].sort((a, b) => {
    if (a.completed !== b.completed) return a.completed ? 1 : -1;
    if (a.dueDate && b.dueDate) return a.dueDate.localeCompare(b.dueDate);
    if (a.dueDate) return -1;
    if (b.dueDate) return 1;
    return b.createdAt.localeCompare(a.createdAt);
  });
}

export function TaskProvider({ children }: { children: React.ReactNode }) {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [filter, setFilter] = useState<TaskFilter>('all');
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    let mounted = true;
    (async () => {
      const stored = await loadTasks();
      if (mounted) {
        setTasks(stored);
        setIsLoading(false);
      }
    })();
    return () => {
      mounted = false;
    };
  }, []);

  const persist = useCallback(async (next: Task[]) => {
    setTasks(next);
    await saveTasks(next);
  }, []);

  const addTask = useCallback(
    async (input: CreateTaskInput): Promise<Task | null> => {
      const title = input.title.trim();
      if (!title) return null;

      const now = new Date().toISOString();
      const task: Task = {
        id: createId(),
        title,
        description: input.description?.trim() || undefined,
        dueDate: input.dueDate || undefined,
        completed: false,
        createdAt: now,
        updatedAt: now,
      };

      await persist([task, ...tasks]);
      return task;
    },
    [persist, tasks],
  );

  const addTasks = useCallback(
    async (titles: string[]): Promise<Task[]> => {
      const now = new Date().toISOString();
      const created: Task[] = titles
        .map((t) => t.trim())
        .filter(Boolean)
        .map((title) => ({
          id: createId(),
          title,
          completed: false,
          createdAt: now,
          updatedAt: now,
        }));

      if (created.length === 0) return [];
      await persist([...created, ...tasks]);
      return created;
    },
    [persist, tasks],
  );

  const toggleTask = useCallback(
    async (id: string) => {
      const next = tasks.map((task) =>
        task.id === id
          ? { ...task, completed: !task.completed, updatedAt: new Date().toISOString() }
          : task,
      );
      await persist(next);
    },
    [persist, tasks],
  );

  const deleteTask = useCallback(
    async (id: string) => {
      await persist(tasks.filter((task) => task.id !== id));
    },
    [persist, tasks],
  );

  const updateTask = useCallback(
    async (id: string, patch: Partial<CreateTaskInput & { completed: boolean }>) => {
      const next = tasks.map((task) => {
        if (task.id !== id) return task;
        return {
          ...task,
          ...patch,
          title: patch.title !== undefined ? patch.title.trim() : task.title,
          description:
            patch.description !== undefined
              ? patch.description.trim() || undefined
              : task.description,
          updatedAt: new Date().toISOString(),
        };
      });
      await persist(next);
    },
    [persist, tasks],
  );

  const visibleTasks = useMemo(() => {
    const query = searchQuery.trim().toLowerCase();
    const filtered = tasks.filter((task) => {
      if (filter === 'active' && task.completed) return false;
      if (filter === 'completed' && !task.completed) return false;
      if (!query) return true;
      return (
        task.title.toLowerCase().includes(query) ||
        (task.description?.toLowerCase().includes(query) ?? false)
      );
    });
    return sortTasks(filtered);
  }, [tasks, filter, searchQuery]);

  const value = useMemo(
    () => ({
      tasks,
      isLoading,
      filter,
      searchQuery,
      setFilter,
      setSearchQuery,
      visibleTasks,
      addTask,
      addTasks,
      toggleTask,
      deleteTask,
      updateTask,
    }),
    [
      tasks,
      isLoading,
      filter,
      searchQuery,
      visibleTasks,
      addTask,
      addTasks,
      toggleTask,
      deleteTask,
      updateTask,
    ],
  );

  return <TaskContext.Provider value={value}>{children}</TaskContext.Provider>;
}

export function useTasks(): TaskContextValue {
  const ctx = useContext(TaskContext);
  if (!ctx) {
    throw new Error('useTasks must be used within a TaskProvider');
  }
  return ctx;
}

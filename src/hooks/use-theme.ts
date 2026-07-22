import { Colors } from '@/constants/theme';
import { useAppTheme } from '@/context/ThemeContext';

export function useTheme() {
  const { scheme } = useAppTheme();
  return Colors[scheme];
}

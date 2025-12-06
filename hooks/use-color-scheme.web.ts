import { useThemePreference } from '@/contexts/theme-context';

export function useColorScheme() {
  const { scheme } = useThemePreference();
  return scheme;
}

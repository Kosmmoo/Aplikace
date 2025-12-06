import { Colors } from '@/constants/theme';
import { useThemePreference } from '@/contexts/theme-context';
import { StyleSheet, View } from 'react-native';
import { ThemedText } from './themed-text';

export function AppHeader() {
  const { scheme } = useThemePreference();
  const accent = Colors[scheme].tint;

  return (
    <View style={styles.header}>
      <ThemedText type="title" style={[styles.title, { color: accent }]}>
        Aplikace
      </ThemedText>
    </View>
  );
}

const styles = StyleSheet.create({
  header: {
    paddingHorizontal: 20,
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#e5e7eb',
  },
  title: {
    fontSize: 24,
    fontWeight: '700',
  },
});

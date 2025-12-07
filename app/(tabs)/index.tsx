import { Link } from 'expo-router';
import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { AppHeader } from '@/components/app-header';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Colors } from '@/constants/theme';
import { useWorkouts } from '@/contexts/workout-context';
import { useColorScheme } from '@/hooks/use-color-scheme';

const recentWorkouts = [
  { name: 'Push + core', time: 'Včera', notes: '4 cviky · 38 min · dobrý pump' },
  { name: 'Nohy a střed', time: 'Středa', notes: 'Dřepy, výpady, zakončeno chůzí' },
  { name: 'Tah / záda', time: 'Pondělí', notes: 'Přitahy, mrtvoly, lehká mobilita' },
];

export default function HomeScreen() {
  const [mode, setMode] = useState<'weight' | 'reps'>('weight');
  const { progressData } = useWorkouts();
  const colorScheme = useColorScheme();
  const accent = Colors[colorScheme ?? 'light'].tint;
  const isDark = colorScheme === 'dark';
  const bubbleBg = isDark ? '#2a2a2a' : '#f8f9fb';
  const bubbleText = isDark ? '#e5e7eb' : '#0f172a';
  const bubbleStyle = { backgroundColor: bubbleBg };
  const bubbleTextStyle = { color: bubbleText };
  const maxValue = Math.max(...progressData.map((item) => item[mode]), 1);

  return (
    <ThemedView style={{ flex: 1 }}>
      <AppHeader />
      <ScrollView contentContainerStyle={styles.container}>
        <ThemedView style={styles.heroCard}>
          <ThemedView style={[styles.bubble, bubbleStyle]}>
            <ThemedText type="title" style={[styles.bubbleText, styles.bubbleTitle, bubbleTextStyle]}>Tvůj přehled</ThemedText>
            <ThemedText style={[styles.bubbleText, bubbleTextStyle]}>Mrkni, jak se posouváš dopředu.</ThemedText>
            <Link href="/training" asChild>
                <ThemedText type="defaultSemiBold" style={styles.ctaText}>
                  Naplánuj další trénink
                </ThemedText>
            </Link>
          </ThemedView>
        </ThemedView>

      <ThemedView style={styles.card}>
        <ThemedView style={[styles.bubble, bubbleStyle]}>
          <ThemedText type="subtitle" style={[styles.bubbleText, styles.bubbleTitle, bubbleTextStyle]}>Jak se zlepšuješ</ThemedText>
          <ThemedText style={[styles.muted, styles.bubbleText, bubbleTextStyle]}>Sleduj váhu nebo opakování</ThemedText>
          <View style={styles.toggleRow}>
            {(['weight', 'reps'] as const).map((key) => {
              const active = mode === key;
              return (
                <Pressable
                  key={key}
                  onPress={() => setMode(key)}
                  style={[styles.toggleBtn, { backgroundColor: active ? accent : (isDark ? '#1f2937' : '#e5e7eb') }]}
                >
                  <ThemedText type="defaultSemiBold" style={{ color: active ? '#fff' : (isDark ? '#e5e7eb' : '#0f172a') }}>
                    {key === 'weight' ? 'Závaží (kg)' : 'Opakování'}
                  </ThemedText>
                </Pressable>
              );
            })}
          </View>

          <View style={styles.chartRow}>
            {progressData.map((item) => {
              const height = 16 + (item[mode] / maxValue) * 120;

              return (
                <View key={item.label} style={styles.barGroup}>
                  <View style={styles.barTrack}>
                    <View style={[styles.barFill, { height, backgroundColor: accent }]} />
                  </View>
                  <ThemedText type="defaultSemiBold">{item.label}</ThemedText>
                  <ThemedText style={styles.mutedSmall}>
                    {mode === 'weight' ? `${item.weight} kg` : `${item.reps}x`}
                  </ThemedText>
                </View>
              );
            })}
          </View>
        </ThemedView>
      </ThemedView>

      <ThemedView style={styles.card}>
        <ThemedView style={[styles.bubble, bubbleStyle]}>
          <ThemedText type="subtitle" style={[styles.bubbleText, styles.bubbleTitle, bubbleTextStyle]}>Poslední tréninky</ThemedText>
          <ThemedText style={[styles.muted, styles.bubbleText, bubbleTextStyle]}>Co jsi odjel naposledy</ThemedText>
          {recentWorkouts.map((workout) => (
            <View key={workout.name} style={styles.workoutItem}>
              <View style={{ flex: 1 }}>
                <ThemedText type="defaultSemiBold" style={[styles.bubbleText, bubbleTextStyle]}>{workout.name}</ThemedText>
                <ThemedText style={[styles.muted, styles.bubbleText, bubbleTextStyle]}>{workout.notes}</ThemedText>
              </View>
              <ThemedText type="defaultSemiBold" style={[styles.timeChip, { color: accent }]}>
                {workout.time}
              </ThemedText>
            </View>
          ))}
        </ThemedView>
      </ThemedView>
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  container: {
    padding: 20,
    gap: 16,
  },
  heroCard: {
    borderRadius: 18,
    padding: 18,
    gap: 8,
  },
  ctaButton: {
    marginTop: 8,
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 12,
    alignSelf: 'flex-start',
  },
  ctaText: {
    color: '#fff',
  },
  card: {
    borderRadius: 18,
    padding: 16,
    gap: 12,
  },
  muted: {
    color: '#6b7280',
  },
  chartRow: {
    flexDirection: 'row',
    alignItems: 'flex-end',
    justifyContent: 'space-between',
    gap: 10,
    marginTop: 8,
  },
  toggleRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 8,
  },
  toggleBtn: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 12,
  },
  barGroup: {
    alignItems: 'center',
    flex: 1,
    gap: 6,
  },
  barTrack: {
    width: '100%',
    minHeight: 140,
    borderRadius: 12,
    backgroundColor: '#e5e7eb',
    justifyContent: 'flex-end',
    padding: 4,
  },
  barFill: {
    width: '100%',
    borderRadius: 10,
  },
  mutedSmall: {
    color: '#6b7280',
    fontSize: 12,
  },
  workoutRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingVertical: 10,
    gap: 10,
  },
  workoutItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    paddingTop: 10,
    gap: 10,
  },
  bubble: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 14,
    gap: 8,
  },
  bubbleText: {
    color: '#0f172a',
  },
  bubbleTitle: {
    fontWeight: '700',
  },
  timeChip: {
    fontSize: 12,
    fontWeight: '600',
  },
});

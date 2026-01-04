import { Link, useRouter } from 'expo-router';
import React, { useState } from 'react';
import { Pressable, ScrollView, StyleSheet, View } from 'react-native';

import { AppHeader } from '@/components/app-header';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Colors } from '@/constants/theme';
import { useWorkouts } from '@/contexts/workout-context';
import { useColorScheme } from '@/hooks/use-color-scheme';

export default function HomeScreen() {
  const [mode, setMode] = useState<'weight' | 'reps'>('weight');
  const { progressData, workoutHistory } = useWorkouts();
  const router = useRouter();
  const colorScheme = useColorScheme();
  const accent = Colors[colorScheme ?? 'light'].tint;
  const isDark = colorScheme === 'dark';
  const bubbleBg = isDark ? '#2a2a2a' : '#f8f9fb';
  const bubbleText = isDark ? '#e5e7eb' : '#0f172a';
  const bubbleStyle = { backgroundColor: bubbleBg };
  const bubbleTextStyle = { color: bubbleText };
  const maxValue = Math.max(...progressData.map((item) => item[mode]), 1);

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const today = new Date();
    const diffTime = today.getTime() - date.getTime();
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24));
    
    if (diffDays === 0) return 'Dnes';
    if (diffDays === 1) return 'Včera';
    if (diffDays < 7) return `Před ${diffDays} dny`;
    return date.toLocaleDateString('cs-CZ');
  };

  return (
    <ThemedView style={styles.screenWrapper}>
      <AppHeader />
      <ScrollView style={styles.screen} contentContainerStyle={styles.screenContent}>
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
          {workoutHistory.length === 0 ? (
            <ThemedText style={[styles.muted, styles.bubbleText, bubbleTextStyle, { marginTop: 8 }]}>
              Zatím žádné tréninky. Začni první! 💪
            </ThemedText>
          ) : (
            workoutHistory.map((session) => (
              <Pressable 
                key={session.id} 
                style={styles.workoutItem}
                onPress={() => router.push(`/training?day=${session.dayKey}`)}
              >
                <View style={{ flex: 1 }}>
                  <ThemedText type="defaultSemiBold" style={[styles.bubbleText, bubbleTextStyle]}>
                    {session.totalWeight.toFixed(1)} kg · {session.totalReps} opakování
                  </ThemedText>
                  <ThemedText style={[styles.muted, styles.bubbleText, bubbleTextStyle, { marginTop: 4 }]}>
                    {session.comment || 'Bez komentáře'}
                  </ThemedText>
                </View>
                <ThemedText type="defaultSemiBold" style={[styles.timeChip, { color: accent }]}>
                  {formatDate(session.date)}
                </ThemedText>
              </Pressable>
            ))
          )}
        </ThemedView>
      </ThemedView>
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  screenWrapper: {
    flex: 1,
    paddingTop: 30,
  },
  screen: {
    paddingHorizontal: 20,
    paddingVertical: 20,
    gap: 12,
  },
  screenContent: {
    gap: 12,
    paddingBottom: 20,
  },
 
  heroCard: {
    borderRadius: 18,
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

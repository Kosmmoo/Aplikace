import React from 'react';
import { Linking, Pressable, ScrollView, StyleSheet, Switch, View } from 'react-native';

import { AppHeader } from '@/components/app-header';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Colors } from '@/constants/theme';
import { useThemePreference } from '@/contexts/theme-context';

export default function SettingsScreen() {
  const { scheme, toggleScheme } = useThemePreference();
  const accent = Colors[scheme].tint;
  const isDark = scheme === 'dark';
  const bubbleBg = isDark ? '#2a2a2a' : '#f8f9fb';
  const bubbleText = isDark ? '#e5e7eb' : '#0f172a';
  const bubbleStyle = { backgroundColor: bubbleBg };
  const bubbleTextStyle = { color: bubbleText };

  return (
    <ThemedView style={styles.screenWrapper}>
      <AppHeader />
      <ScrollView style={styles.screen} contentContainerStyle={styles.screenContent}>
        <ThemedView style={styles.card}>
          <ThemedView style={[styles.bubble, bubbleStyle]}>
            <ThemedText type="subtitle" style={[styles.bubbleText, styles.bubbleTitle, bubbleTextStyle]}>Režim zobrazení</ThemedText>
            <ThemedText style={[styles.muted, styles.bubbleText, bubbleTextStyle]}>Přepínej mezi světlým a tmavým režimem.</ThemedText>
            <View style={styles.switchRow}>
              <Switch
                value={scheme === 'dark'}
                onValueChange={toggleScheme}
                trackColor={{ true: accent, false: '#d1d5db' }}
              />
              <ThemedText style={[styles.modeLabel, styles.bubbleText, bubbleTextStyle]}>{scheme === 'dark' ? 'Dark mode' : 'Light mode'}</ThemedText>
            </View>
          </ThemedView>
        </ThemedView>

        <ThemedView style={styles.card}>
          <ThemedView style={[styles.bubble, bubbleStyle]}>
            <ThemedText type="subtitle" style={[styles.bubbleText, styles.bubbleTitle, bubbleTextStyle]}>Jak aplikace funguje</ThemedText>
            <View style={styles.listSection}>
              <View>
                <ThemedText type="defaultSemiBold" style={[styles.bubbleText, bubbleTextStyle]}>Domů</ThemedText>
                <ThemedText style={[styles.muted, styles.bubbleText, bubbleTextStyle]}>Progres a poslední tréninky na očích.</ThemedText>
              </View>
              <View>
                <ThemedText type="defaultSemiBold" style={[styles.bubbleText, bubbleTextStyle]}>Cvičení</ThemedText>
                <ThemedText style={[styles.muted, styles.bubbleText, bubbleTextStyle]}>Kalendář, nástěnka cviků a swipe mezi nimi.</ThemedText>
              </View>
              <View>
                <ThemedText type="defaultSemiBold" style={[styles.bubbleText, bubbleTextStyle]}>Nastavení</ThemedText>
                <ThemedText style={[styles.muted, styles.bubbleText, bubbleTextStyle]}>Tady měníš vzhled a čteš instrukce.</ThemedText>
              </View>
            </View>
          </ThemedView>
        </ThemedView>

        <ThemedView style={styles.card}>
          <ThemedView style={[styles.bubble, bubbleStyle]}>
            <ThemedText type="subtitle" style={[styles.bubbleText, styles.bubbleTitle, bubbleTextStyle]}>Podpora</ThemedText>
            <ThemedText style={[styles.muted, styles.bubbleText, bubbleTextStyle]}>Nápad nebo problém? Dej vědět.</ThemedText>
            <Pressable
              onPress={() => Linking.openURL('mailto:vasik.pesek@icloud.com')}
              style={[styles.button, { borderColor: accent }]}
            >
              <ThemedText type="defaultSemiBold" style={[styles.buttonText, { color: accent }]}>Napsat</ThemedText>
            </Pressable>
          </ThemedView>
        </ThemedView>
      </ScrollView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  screenWrapper: {
    flex: 1,
    paddingTop: 32,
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
  card: {
    borderRadius: 18,
    gap: 12,
  },
  switchSection: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 16,
  },
  switchLeft: {
    flex: 1,
    gap: 6,
  },
  switchRight: {
    paddingLeft: 10,
  },
  switchRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    marginTop: 6,
  },
  listSection: {
    gap: 10,
    marginTop: 6,
  },
  muted: {
    color: '#6b7280',
  },
  modeLabel: {
    color: '#6b7280',
  },
  listItem: {
    gap: 4,
  },
  buttonText: {
    fontWeight: '600',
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
  button: {
    borderWidth: 2,
    borderRadius: 8,
    paddingHorizontal: 16,
    paddingVertical: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

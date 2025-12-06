import React, { useMemo, useState } from 'react';
import { Dimensions, FlatList, Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';

import { AppHeader } from '@/components/app-header';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Colors } from '@/constants/theme';
import { useColorScheme } from '@/hooks/use-color-scheme';

type ExerciseSet = {
  id: string;
  reps: number;
  weight: number;
  completed: boolean;
};

type Exercise = {
  id: string;
  name: string;
  sets: ExerciseSet[];
};

type DayItem = {
  key: string;
  day: string;
  label: string;
};

const exerciseLibrary = [
  'Bench press',
  'Dřepy',
  'Mrtvý tah',
  'Přitahy v předklonu',
  'Tlaky na ramena',
  'Kliky na bradlech',
  'Biceps s jednoručkami',
  'Veslování na stroji',
  'Farmerův chod',
  'Plank / střed',
];

function buildWeek(): DayItem[] {
  const today = new Date();

  return Array.from({ length: 7 }).map((_, idx) => {
    const date = new Date(today);
    date.setDate(today.getDate() + idx);
    const dayName = date.toLocaleDateString('cs-CZ', { weekday: 'short' }).replace('.', '');
    const dayNum = date.getDate().toString();
    return {
      key: date.toISOString().slice(0, 10),
      day: dayName,
      label: dayNum,
    };
  });
}

export default function TrainingScreen() {
  const colorScheme = useColorScheme();
  const accent = Colors[colorScheme ?? 'light'].tint;
  const isDark = colorScheme === 'dark';
  const cardBg = isDark ? '#2a2a2a' : '#f8f9fb';
  const inputBg = isDark ? '#1f1f1f' : '#eef1f4';
  const borderColor = isDark ? '#3a3a3a' : '#e5e7eb';

  const week = useMemo(() => buildWeek(), []);
  const [selectedDay, setSelectedDay] = useState<string>(week[0]?.key ?? '');
  const [calendarCollapsed, setCalendarCollapsed] = useState(false);
  const [plans, setPlans] = useState<Record<string, Exercise[]>>({
    [week[0]?.key ?? '']: [
      {
        id: 'ex-1',
        name: 'Bench press',
        sets: [
          { id: 's-1', reps: 8, weight: 60, completed: false },
          { id: 's-2', reps: 10, weight: 60, completed: false },
          { id: 's-3', reps: 12, weight: 50, completed: false },
        ],
      },
    ],
  });
  const [libraryOpen, setLibraryOpen] = useState(false);

  const plan = plans[selectedDay] ?? [];

  const addExercise = (name: string) => {
    setPlans((prev) => {
      const nextList = [
        ...(prev[selectedDay] ?? []),
        {
          id: `${selectedDay}-${Date.now()}`,
          name,
          sets: [{ id: '1', reps: 10, weight: 20, completed: false }],
        },
      ];
      return { ...prev, [selectedDay]: nextList };
    });
    setLibraryOpen(false);
  };

  const removeExercise = (exerciseId: string) => {
    setPlans((prev) => {
      const updated = (prev[selectedDay] ?? []).filter((ex) => ex.id !== exerciseId);
      return { ...prev, [selectedDay]: updated };
    });
  };

  const toggleSet = (exerciseId: string, setId: string) => {
    setPlans((prev) => {
      const updated = (prev[selectedDay] ?? []).map((ex) =>
        ex.id === exerciseId
          ? {
              ...ex,
              sets: ex.sets.map((s) => (s.id === setId ? { ...s, completed: !s.completed } : s)),
            }
          : ex
      );
      return { ...prev, [selectedDay]: updated };
    });
  };

  const adjustSet = (exerciseId: string, setId: string, field: 'reps' | 'weight', delta: number) => {
    setPlans((prev) => {
      const updated = (prev[selectedDay] ?? []).map((ex) =>
        ex.id === exerciseId
          ? {
              ...ex,
              sets: ex.sets.map((s) =>
                s.id === setId
                  ? {
                      ...s,
                      [field]: Math.max(field === 'reps' ? 1 : 0, s[field] + delta),
                    }
                  : s
              ),
            }
          : ex
      );
      return { ...prev, [selectedDay]: updated };
    });
  };

  const addSet = (exerciseId: string) => {
    setPlans((prev) => {
      const updated = (prev[selectedDay] ?? []).map((ex) =>
        ex.id === exerciseId
          ? {
              ...ex,
              sets: [
                ...ex.sets,
                { id: `${Date.now()}-${Math.random()}`, reps: 10, weight: 20, completed: false },
              ],
            }
          : ex
      );
      return { ...prev, [selectedDay]: updated };
    });
  };

  const removeSet = (exerciseId: string, setId: string) => {
    setPlans((prev) => {
      const updated = (prev[selectedDay] ?? []).map((ex) =>
        ex.id === exerciseId
          ? {
              ...ex,
              sets: ex.sets.filter((s) => s.id !== setId),
            }
          : ex
      );
      return { ...prev, [selectedDay]: updated };
    });
  };

  const isExerciseComplete = (exercise: Exercise) =>
    exercise.sets.length > 0 && exercise.sets.every((s) => s.completed);

  const renderDay = ({ item }: { item: DayItem }) => {
    const isSelected = item.key === selectedDay;
    const dayChipBg = isDark ? '#3a3a3a' : '#e5e7eb';
    


    return (
      <Pressable
        onPress={() => {
          setSelectedDay(item.key);
          setCalendarCollapsed(true);
        }}
        style={[
          styles.dayChip,
          { backgroundColor: dayChipBg, borderColor },
          isSelected && { backgroundColor: accent, shadowOpacity: 0.15 },
        ]}
      >
        <Text style={[styles.dayNumber, { fontSize: 20, color: '#000' }]}>
          {String(item.label)}
        </Text>
      </Pressable>
    );
  };

  return (
    <ThemedView style={styles.screenWrapper}>
      <AppHeader />
      <ThemedView style={styles.screen}>
        <ThemedView style={[styles.bubble, { backgroundColor: cardBg, borderColor, borderWidth: 1 }]}>
          <ThemedText type="title" style={[styles.bubbleTitle, { color: isDark ? '#e5e7eb' : '#0f172a' }]}>
            Tréninkový kalendář
          </ThemedText>
          <ThemedText style={[styles.subheading, { color: isDark ? '#9ca3af' : '#6b7280' }]}>Klikni na den a rozepiš plán.</ThemedText>

        <FlatList
            horizontal
            data={week}
            renderItem={({ item }) => {
              const isSelected = item.key === selectedDay;
              return (
                <Pressable
                  onPress={() => {
                    setSelectedDay(item.key);
                    setCalendarCollapsed(true);
                  }}
                  style={[
                    styles.dayChip,
                    {
                      backgroundColor: isSelected ? accent : (isDark ? '#3a3a3a' : '#e5e7eb'),
                      borderColor,
                    },
                  ]}
                >
                  <Text style={{ fontSize: 20, color: isSelected ? '#fff' : (isDark ? '#fff' : '#000'), fontWeight: 'bold' }}>
                    {item.label}
                  </Text>
                  <Text style={{ fontSize: 10, color: isSelected ? '#fff' : (isDark ? '#ccc' : '#666'), marginTop: 2 }}>
                    {item.day}
                  </Text>
                </Pressable>
              );
            }}
            keyExtractor={(item) => item.key}
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.calendarRow}
            scrollEnabled={true}
            snapToInterval={Dimensions.get('window').width - 40}
            snapToAlignment="start"
            decelerationRate="fast"
          />
        </ThemedView>

        <ThemedView style={[styles.planCard, { backgroundColor: cardBg, borderColor }]}> 
          <View style={styles.planHeader}>
            <ThemedText type="subtitle">Plán pro vybraný den</ThemedText>
            <ThemedText style={styles.hint}>Přidej cviky a spravuj sady</ThemedText>
          </View>

          {plan.length === 0 ? (
            <View style={styles.emptyState}>
              <ThemedText style={styles.muted}>Prázdná nástěnka. Přidej první cvik.</ThemedText>
              <Pressable style={[styles.addButton, { backgroundColor: accent }]} onPress={() => setLibraryOpen(true)}>
                <ThemedText style={styles.addButtonText}>+ Přidat cvik</ThemedText>
              </Pressable>
            </View>
          ) : (
            <ScrollView contentContainerStyle={styles.exerciseList}>
              {plan.map((exercise) => {
                const isComplete = isExerciseComplete(exercise);
                return (
                  <View
                    key={exercise.id}
                    style={[
                      styles.exerciseBlock,
                      { borderColor },
                      isComplete && styles.exerciseBlockComplete,
                    ]}
                  >
                    <View style={styles.exerciseHeader}>
                      <ThemedText type="defaultSemiBold" style={[styles.exerciseName, isComplete && { color: accent }]}>
                        {exercise.name}
                      </ThemedText>
                      <Pressable onPress={() => removeExercise(exercise.id)} style={styles.removeButton}>
                        <ThemedText style={styles.removeButtonText}>✕</ThemedText>
                      </Pressable>
                    </View>

                    {exercise.sets.map((set, idx) => (
                      <View key={set.id} style={[styles.setRow, { backgroundColor: inputBg, borderColor }]}>
                        <Pressable
                          onPress={() => toggleSet(exercise.id, set.id)}
                          style={styles.checkboxArea}
                        >
                          <View style={[styles.checkbox, { borderColor }, set.completed && { backgroundColor: accent, borderColor: accent }]}>
                            {set.completed && <ThemedText style={styles.checkmark}>✓</ThemedText>}
                          </View>
                          <ThemedText style={styles.setLabel}>Opakování {idx + 1}</ThemedText>
                        </Pressable>

                        <View style={styles.setControls}>
                          <View style={styles.control}>
                            <ThemedText style={styles.controlLabel}>Váha</ThemedText>
                            <View style={styles.controlButtons}>
                              <Pressable
                                style={[styles.smallBtn, { backgroundColor: inputBg, borderColor }]}
                                onPress={() => adjustSet(exercise.id, set.id, 'weight', -2)}
                              >
                                <ThemedText style={styles.btnText}>−</ThemedText>
                              </Pressable>
                              <ThemedText type="defaultSemiBold" style={styles.controlValue}>{set.weight} kg</ThemedText>
                              <Pressable
                                style={[styles.smallBtn, { backgroundColor: inputBg, borderColor }]}
                                onPress={() => adjustSet(exercise.id, set.id, 'weight', 2)}
                              >
                                <ThemedText style={styles.btnText}>+</ThemedText>
                              </Pressable>
                            </View>
                          </View>

                          <View style={styles.control}>
                            <ThemedText style={styles.controlLabel}>Opak.</ThemedText>
                            <View style={styles.controlButtons}>
                              <Pressable
                                style={[styles.smallBtn, { backgroundColor: inputBg, borderColor }]}
                                onPress={() => adjustSet(exercise.id, set.id, 'reps', -1)}
                              >
                                <ThemedText style={styles.btnText}>−</ThemedText>
                              </Pressable>
                              <ThemedText type="defaultSemiBold" style={styles.controlValue}>{set.reps}x</ThemedText>
                              <Pressable
                                style={[styles.smallBtn, { backgroundColor: inputBg, borderColor }]}
                                onPress={() => adjustSet(exercise.id, set.id, 'reps', 1)}
                              >
                                <ThemedText style={styles.btnText}>+</ThemedText>
                              </Pressable>
                            </View>
                          </View>

                          <Pressable
                            onPress={() => removeSet(exercise.id, set.id)}
                            style={[styles.removeSetBtn, { backgroundColor: inputBg, borderColor }]}
                          >
                            <ThemedText style={styles.removeSetText}>✕</ThemedText>
                          </Pressable>
                        </View>
                      </View>
                    ))}

                    <Pressable style={[styles.addSetBtn, { borderColor: accent }]} onPress={() => addSet(exercise.id)}>
                      <ThemedText style={[styles.addSetText, { color: accent }]}>+ Přidat Opakování</ThemedText>
                    </Pressable>
                  </View>
                );
              })}
            </ScrollView>
          )}

          <Pressable style={[styles.fab, { backgroundColor: accent }]} onPress={() => setLibraryOpen(true)}>
            <ThemedText style={styles.fabText}>+</ThemedText>
          </Pressable>
        </ThemedView>

        <Modal visible={libraryOpen} animationType="slide" transparent>
          <Pressable style={styles.backdrop} onPress={() => setLibraryOpen(false)} />
          <ThemedView style={[styles.bottomSheet, { backgroundColor: cardBg, borderColor }]}> 
            <ThemedText type="subtitle">Knihovna cviků</ThemedText>
            <ThemedText style={styles.muted}>Vyber a přidej do plánu</ThemedText>
            <ScrollView contentContainerStyle={styles.libraryList}>
              {exerciseLibrary.map((exercise) => (
                <Pressable key={exercise} style={[styles.libraryItem, { borderColor }]} onPress={() => addExercise(exercise)}>
                  <ThemedText type="defaultSemiBold">{exercise}</ThemedText>
                  <ThemedText style={styles.muted}>Přidat</ThemedText>
                </Pressable>
              ))}
            </ScrollView>
          </ThemedView>
        </Modal>
      </ThemedView>
    </ThemedView>
  );
}

const styles = StyleSheet.create({
  screenWrapper: {
    flex: 1,
  },
  screen: {
    flex: 1,
    padding: 20,
    gap: 12,
  },
  heading: {
    marginBottom: 2,
  },
  subheading: {
    color: '#6b7280',
  },
  calendarRow: {
    gap: 6,
    paddingVertical: 8,
    paddingHorizontal: 4,
  },
  dayChip: {
    paddingVertical: 12,
    paddingHorizontal: 10,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
    width: 50,
    minHeight: 75,
    borderWidth: 1,
    backgroundColor: '#e5e7eb',
  },
  dayContent: {
    alignItems: 'center',
    gap: 2,
  },
  dayNumber: {
    fontSize: 16,
    fontWeight: '800',
    color: '#0f172a',
    textAlign: 'center',
  },
  dayName: {
    fontSize: 10,
    fontWeight: '500',
    textTransform: 'capitalize',
    color: '#6b7280',
    textAlign: 'center',
  },
  dayText: {
    textTransform: 'capitalize',
    fontSize: 11,
    fontWeight: '600',
  },
  dayTextSelected: {
    color: '#fff',
  },
  planCard: {
    marginTop: 20,
    borderRadius: 18,
    padding: 16,
    gap: 12,
    position: 'relative',
    flex: 1,
    borderWidth: 1,
  },
  planHeader: {
    gap: 4,
  },
  hint: {
    color: '#6b7280',
  },
  emptyState: {
    alignItems: 'center',
    gap: 10,
    paddingVertical: 20,
  },
  muted: {
    color: '#6b7280',
  },
  addButton: {
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 12,
  },
  addButtonText: {
    color: '#fff',
    fontWeight: '600',
  },
  exerciseList: {
    gap: 14,
  },
  exerciseBlock: {
    gap: 10,
    padding: 12,
    borderRadius: 14,
    borderWidth: 1,
    backgroundColor: 'transparent',
  },
  exerciseBlockComplete: {
    opacity: 0.7,
  },
  exerciseHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  exerciseName: {
    fontSize: 16,
  },
  removeButton: {
    padding: 4,
  },
  removeButtonText: {
    fontSize: 18,
    color: '#ef4444',
  },
  setRow: {
    borderRadius: 12,
    padding: 12,
    gap: 12,
    borderWidth: 1,
  },
  checkboxArea: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  checkbox: {
    width: 24,
    height: 24,
    borderRadius: 6,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  checkmark: {
    color: '#fff',
    fontSize: 14,
    fontWeight: 'bold',
  },
  setLabel: {
    color: '#6b7280',
  },
  setControls: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  control: {
    flex: 1,
    gap: 4,
    alignItems: 'center',
  },
  controlLabel: {
    fontSize: 12,
    color: '#6b7280',
  },
  controlButtons: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  smallBtn: {
    width: 32,
    height: 32,
    borderRadius: 8,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  btnText: {
    fontSize: 14,
    fontWeight: '600',
  },
  controlValue: {
    fontSize: 12,
    minWidth: 36,
    textAlign: 'center',
  },
  removeSetBtn: {
    padding: 6,
    borderRadius: 8,
    borderWidth: 1,
  },
  removeSetText: {
    color: '#ef4444',
    fontSize: 16,
  },
  addSetBtn: {
    paddingVertical: 8,
    paddingHorizontal: 12,
    borderRadius: 10,
    borderWidth: 1,
    alignItems: 'center',
  },
  addSetText: {
    fontWeight: '600',
  },
  bubbleTitle: {
    fontWeight: '700',
  },
  bubbleText: {
    color: '#0f172a',
  },
  bubble: {
    paddingHorizontal: 16,
    paddingVertical: 12,
    borderRadius: 14,
    gap: 8,
  },
  fab: {
    position: 'absolute',
    right: 16,
    bottom: 16,
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  fabText: {
    color: '#fff',
    fontSize: 22,
    lineHeight: 22,
  },
  backdrop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(0,0,0,0.4)',
  },
  bottomSheet: {
    position: 'absolute',
    left: 0,
    right: 0,
    bottom: 0,
    maxHeight: '70%',
    borderTopLeftRadius: 24,
    borderTopRightRadius: 24,
    padding: 20,
    gap: 8,
    borderWidth: 1,
  },
  libraryList: {
    gap: 10,
    paddingVertical: 6,
  },
  libraryItem: {
    paddingVertical: 12,
    borderBottomWidth: 1,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
});

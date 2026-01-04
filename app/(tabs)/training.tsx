import { useLocalSearchParams } from 'expo-router';
import React, { useEffect, useState } from 'react';
import {
  Dimensions,
  FlatList,
  Keyboard,
  KeyboardAvoidingView,
  Modal,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  View,
} from 'react-native';

import { AppHeader } from '@/components/app-header';
import { ThemedText } from '@/components/themed-text';
import { ThemedView } from '@/components/themed-view';
import { Colors } from '@/constants/theme';
import { DayItem, Exercise, useWorkouts } from '@/contexts/workout-context';
import { useColorScheme } from '@/hooks/use-color-scheme';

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


export default function TrainingScreen() {
  const colorScheme = useColorScheme();
  const accent = Colors[colorScheme ?? 'light'].tint;
  const isDark = colorScheme === 'dark';
  const cardBg = isDark ? '#2a2a2a' : '#f8f9fb';
  const inputBg = isDark ? '#1f1f1f' : '#eef1f4';
  const borderColor = isDark ? '#3a3a3a' : '#e5e7eb';

  const { week, plans, setPlans, addWorkoutSession } = useWorkouts();
  const params = useLocalSearchParams();
  const [selectedDay, setSelectedDay] = useState<string>(params.day ? (params.day as string) : (week[0]?.key ?? ''));
  const [calendarCollapsed, setCalendarCollapsed] = useState(false);
  const [libraryOpen, setLibraryOpen] = useState(false);
  const [sessionActive, setSessionActive] = useState(false);
  const [sessionStart, setSessionStart] = useState<number | null>(null);
  const [elapsed, setElapsed] = useState(0);
  const [weightInputs, setWeightInputs] = useState<Record<string, string>>({});
  const [repsInputs, setRepsInputs] = useState<Record<string, string>>({});
  const [focusedSetId, setFocusedSetId] = useState<string | null>(null);
  const [exerciseComments, setExerciseComments] = useState<Record<string, string>>({});
  const [focusedCommentId, setFocusedCommentId] = useState<string | null>(null);
  const [summaryVisible, setSummaryVisible] = useState(false);
  const [workoutComment, setWorkoutComment] = useState('');
  const [focusedSummaryComment, setFocusedSummaryComment] = useState(false);

  const plan = plans[selectedDay] ?? [];

  const addExercise = (name: string) => {
    setPlans((prev) => {
      const newExerciseId = `${selectedDay}-${Date.now()}`;
      const nextList = [
        ...(prev[selectedDay] ?? []),
        {
          id: newExerciseId,
          name,
          sets: [{ id: `${newExerciseId}-1`, reps: 10, weight: 20, completed: false }],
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
                { id: `${exerciseId}-${Date.now()}-${Math.random()}`, reps: 10, weight: 20, completed: false },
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

  const updateSetValue = (exerciseId: string, setId: string, field: 'weight' | 'reps', value: number) => {
    setPlans((prev) => {
      const updated = (prev[selectedDay] ?? []).map((ex) =>
        ex.id === exerciseId
          ? {
              ...ex,
              sets: ex.sets.map((s) =>
                s.id === setId
                  ? {
                      ...s,
                      [field]: Math.max(field === 'reps' ? 1 : 0, Number.isFinite(value) ? value : 0),
                    }
                  : s
              ),
            }
          : ex
      );
      return { ...prev, [selectedDay]: updated };
    });
  };

  const startSession = () => {
    setSessionStart(Date.now());
    setElapsed(0);
    setSessionActive(true);
    setExerciseComments({});
    setWorkoutComment('');
  };

  const stopSession = () => {
    setSessionActive(false);
    setSessionStart(null);
    setSummaryVisible(true);
  };

  const finishWorkout = () => {
    // Uložit komentáře do exercises
    const updatedPlan = plan.map((ex) => ({
      ...ex,
      comment: exerciseComments[ex.id] || ex.comment,
    }));
    
    setPlans((prev) => ({ ...prev, [selectedDay]: updatedPlan }));

    // Spočítat statistiky
    const totalWeight = plan.reduce((sum, ex) => 
      sum + ex.sets.filter(s => s.completed).reduce((s, set) => s + set.weight, 0), 0
    );
    const totalReps = plan.reduce((sum, ex) => 
      sum + ex.sets.filter(s => s.completed).reduce((s, set) => s + set.reps, 0), 0
    );

    // Přidat do historie
    addWorkoutSession({
      id: `${selectedDay}-${Date.now()}`,
      date: new Date().toISOString(),
      dayKey: selectedDay,
      totalWeight,
      totalReps,
      comment: workoutComment,
      exercises: updatedPlan,
    });

    setSummaryVisible(false);
    setExerciseComments({});
    setWorkoutComment('');
  };

  useEffect(() => {
    if (!sessionActive || sessionStart === null) return undefined;
    const id = setInterval(() => {
      setElapsed(Math.max(0, Math.floor((Date.now() - sessionStart) / 1000)));
    }, 1000);
    return () => clearInterval(id);
  }, [sessionActive, sessionStart]);

  const formatDuration = (seconds: number) => {
    const mm = String(Math.floor(seconds / 60)).padStart(2, '0');
    const ss = String(seconds % 60).padStart(2, '0');
    return `${mm}:${ss}`;
  };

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
    <KeyboardAvoidingView
      behavior={Platform.OS === 'ios' ? 'height' : undefined}
      style={{ flex: 1 }}
    >
      <ThemedView style={styles.screenWrapper}>
        <AppHeader />
        <ScrollView style={styles.screen} contentContainerStyle={styles.screenContent} keyboardShouldPersistTaps="handled" keyboardDismissMode="on-drag">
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
            <Pressable
              style={[styles.startBtn, { backgroundColor: accent, opacity: plan.length === 0 ? 0.5 : 1 }]}
              disabled={plan.length === 0}
              onPress={startSession}
            >
              <ThemedText style={styles.startBtnText}>Začít trénink</ThemedText>
            </Pressable>
          </View>

          {plan.length === 0 ? (
            <View style={styles.emptyState}>
              <ThemedText style={styles.muted}>Prázdná nástěnka. Přidej první cvik.</ThemedText>
              <Pressable style={[styles.addButton, { backgroundColor: accent }]} onPress={() => setLibraryOpen(true)}>
                <ThemedText style={styles.addButtonText}>+ Přidat cvik</ThemedText>
              </Pressable>
            </View>
          ) : (
            <View style={styles.exerciseList}>
              {plan.map((exercise) => {
                const isComplete = isExerciseComplete(exercise);
                return (
                  <View
                    key={exercise.id}
                    style={[
                      styles.exerciseBlock,
                      { borderColor, backgroundColor: isDark ? '#252525' : '#fafbfc' },
                      isComplete && styles.exerciseBlockComplete,
                    ]}
                  >
                    <View style={styles.exerciseHeader}>
                      <View style={{ flex: 1 }}>
                        <ThemedText type="defaultSemiBold" style={[styles.exerciseName, isComplete && { color: accent }]}>
                          {exercise.name}
                        </ThemedText>
                      </View>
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
                            <ThemedText style={styles.controlLabel}>Váha (kg)</ThemedText>
                            <TextInput
                              style={[
                                styles.inputField,
                                { backgroundColor: inputBg, borderColor: focusedSetId === set.id ? accent : borderColor, color: isDark ? '#f3f4f6' : '#111827' },
                              ]}
                              value={weightInputs[`${exercise.id}-${set.id}`] ?? String(set.weight)}
                              keyboardType="decimal-pad"
                              returnKeyType="done"
                              blurOnSubmit
                              placeholder="0"
                              placeholderTextColor={isDark ? '#9ca3af' : '#9ca3af'}
                              selectionColor={accent}
                              onSubmitEditing={Keyboard.dismiss}
                              onFocus={() => setFocusedSetId(set.id)}
                              onChangeText={(text) => {
                                setWeightInputs((prev) => ({ ...prev, [`${exercise.id}-${set.id}`]: text }));
                              }}
                              onBlur={() => {
                                const raw = weightInputs[`${exercise.id}-${set.id}`];
                                const cleaned = (raw ?? '').replace(',', '.');
                                const val = parseFloat(cleaned);
                                const next = Number.isNaN(val) ? 0 : val;
                                setWeightInputs((prev) => ({ ...prev, [`${exercise.id}-${set.id}`]: String(next) }));
                                setFocusedSetId(null);
                                
                                // Vždy aktualizuj váhu v plans
                                updateSetValue(exercise.id, set.id, 'weight', next);
                              }}
                            />
                          </View>

                          <View style={styles.control}>
                            <ThemedText style={styles.controlLabel}>Opak.</ThemedText>
                            <TextInput
                              style={[
                                styles.inputField,
                                { backgroundColor: inputBg, borderColor: focusedSetId === `reps-${set.id}` ? accent : borderColor, color: isDark ? '#f3f4f6' : '#111827' },
                              ]}
                              value={repsInputs[`${exercise.id}-${set.id}`] ?? String(set.reps)}
                              keyboardType="number-pad"
                              returnKeyType="done"
                              blurOnSubmit
                              placeholder="10"
                              placeholderTextColor={isDark ? '#9ca3af' : '#9ca3af'}
                              selectionColor={accent}
                              onSubmitEditing={Keyboard.dismiss}
                              onFocus={() => setFocusedSetId(`reps-${set.id}`)}
                              onChangeText={(text) => {
                                setRepsInputs((prev) => ({ ...prev, [`${exercise.id}-${set.id}`]: text }));
                              }}
                              onBlur={() => {
                                const raw = repsInputs[`${exercise.id}-${set.id}`];
                                const val = parseInt(raw ?? '', 10);
                                const next = Math.max(1, Number.isNaN(val) ? 1 : val);
                                setRepsInputs((prev) => ({ ...prev, [`${exercise.id}-${set.id}`]: String(next) }));
                                setFocusedSetId(null);
                                
                                // Aktualizuj opakování v plans
                                updateSetValue(exercise.id, set.id, 'reps', next);
                              }}
                            />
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

                    {exercise.comment && (
                      <View style={[styles.exerciseComment, { backgroundColor: inputBg, borderColor }]}>
                        <ThemedText style={styles.commentText}>{exercise.comment}</ThemedText>
                      </View>
                    )}
                  </View>
                );
              })}
            </View>
          )}
          <Pressable style={[styles.fab, { backgroundColor: accent }]} onPress={() => setLibraryOpen(true)}>
            <ThemedText style={styles.fabText}>+</ThemedText>
          </Pressable>
        </ThemedView>
        </ScrollView>

        <Modal visible={libraryOpen} animationType="slide" transparent onRequestClose={() => setLibraryOpen(false)}>
          <ThemedView style={{ flex: 1, padding: 20, paddingTop: 60 }}>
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

        <Modal visible={sessionActive} animationType="slide" presentationStyle="fullScreen">
          <ThemedView style={[styles.sessionWrapper, { backgroundColor: cardBg }]}> 
            <ThemedText type="title" style={styles.sessionTitle}>Právě cvičíš</ThemedText>
            <ThemedText style={[styles.sessionTimer, { color: accent }]}>{formatDuration(elapsed)}</ThemedText>
            <ThemedText style={styles.sessionSub}>Den: {week.find((d) => d.key === selectedDay)?.day ?? 'Dnes'}</ThemedText>

            <ScrollView contentContainerStyle={styles.sessionList}>
              {plan.length === 0 ? (
                <ThemedText style={styles.muted}>Žádné cviky pro tento den.</ThemedText>
              ) : (
                plan.map((exercise) => {
                  const isExerciseComplete = exercise.sets.length > 0 && exercise.sets.every((s) => s.completed);
                  return (
                    <View key={exercise.id} style={[styles.sessionExercise, { borderColor, backgroundColor: isDark ? '#252525' : '#fafbfc' }, isExerciseComplete && { borderColor: accent, backgroundColor: isDark ? '#1a1a1a' : '#f0fdf4' }]}> 
                      <ThemedText type="defaultSemiBold" style={[isExerciseComplete && { color: accent }]}>{exercise.name}</ThemedText>
                      {exercise.sets.map((set, idx) => (
                        <View key={set.id} style={[styles.sessionSetRow, { gap: 8 }]}>
                          <Pressable
                            onPress={() => toggleSet(exercise.id, set.id)}
                            style={[styles.checkbox, { borderColor }, set.completed && { backgroundColor: accent, borderColor: accent }]}
                          >
                            {set.completed && <ThemedText style={styles.checkmark}>✓</ThemedText>}
                          </Pressable>
                          
                          <View style={{ flex: 1 }}>
                            <ThemedText style={styles.sessionSetLabel}>Opakování {idx + 1}</ThemedText>
                          </View>

                          <View style={styles.sessionSetControls}>
                            <View style={styles.sessionSetInput}>
                              <ThemedText style={[styles.sessionInputLabel, { fontSize: 10 }]}>Váha</ThemedText>
                              <TextInput
                                style={[
                                  styles.sessionInputField,
                                  { backgroundColor: inputBg, borderColor: focusedSetId === set.id ? accent : borderColor, color: isDark ? '#f3f4f6' : '#111827' },
                                ]}
                                value={weightInputs[`${exercise.id}-${set.id}`] ?? String(set.weight)}
                                keyboardType="decimal-pad"
                                returnKeyType="done"
                                blurOnSubmit
                                placeholder="0"
                                placeholderTextColor={isDark ? '#9ca3af' : '#9ca3af'}
                                onSubmitEditing={Keyboard.dismiss}
                                onFocus={() => setFocusedSetId(set.id)}
                                onChangeText={(text) => {
                                  setWeightInputs((prev) => ({ ...prev, [`${exercise.id}-${set.id}`]: text }));
                                }}
                                onBlur={() => {
                                  const raw = weightInputs[`${exercise.id}-${set.id}`];
                                  const cleaned = (raw ?? '').replace(',', '.');
                                  const val = parseFloat(cleaned);
                                  const next = Number.isNaN(val) ? 0 : val;
                                  setWeightInputs((prev) => ({ ...prev, [`${exercise.id}-${set.id}`]: String(next) }));
                                  setFocusedSetId(null);
                                  updateSetValue(exercise.id, set.id, 'weight', next);
                                }}
                              />
                            </View>

                            <View style={styles.sessionSetInput}>
                              <ThemedText style={[styles.sessionInputLabel, { fontSize: 10 }]}>Opak.</ThemedText>
                              <TextInput
                                style={[
                                  styles.sessionInputField,
                                  { backgroundColor: inputBg, borderColor: focusedSetId === `reps-${set.id}` ? accent : borderColor, color: isDark ? '#f3f4f6' : '#111827' },
                                ]}
                                value={repsInputs[`${exercise.id}-${set.id}`] ?? String(set.reps)}
                                keyboardType="number-pad"
                                returnKeyType="done"
                                blurOnSubmit
                                placeholder="10"
                                placeholderTextColor={isDark ? '#9ca3af' : '#9ca3af'}
                                onSubmitEditing={Keyboard.dismiss}
                                onFocus={() => setFocusedSetId(`reps-${set.id}`)}
                                onChangeText={(text) => {
                                  setRepsInputs((prev) => ({ ...prev, [`${exercise.id}-${set.id}`]: text }));
                                }}
                                onBlur={() => {
                                  const raw = repsInputs[`${exercise.id}-${set.id}`];
                                  const val = parseInt(raw ?? '', 10);
                                  const next = Math.max(1, Number.isNaN(val) ? 1 : val);
                                  setRepsInputs((prev) => ({ ...prev, [`${exercise.id}-${set.id}`]: String(next) }));
                                  setFocusedSetId(null);
                                  updateSetValue(exercise.id, set.id, 'reps', next);
                                }}
                              />
                            </View>
                          </View>
                        </View>
                      ))}
                      
                      <TextInput
                        style={[
                          styles.commentInput,
                          { backgroundColor: inputBg, borderColor: focusedCommentId === exercise.id ? accent : borderColor, color: isDark ? '#f3f4f6' : '#111827' },
                        ]}
                        value={exerciseComments[exercise.id] || ''}
                        placeholder="Přidat komentář ke cviku..."
                        placeholderTextColor={isDark ? '#9ca3af' : '#9ca3af'}
                        multiline
                        numberOfLines={2}
                        returnKeyType="done"
                        blurOnSubmit={true}
                        onFocus={() => setFocusedCommentId(exercise.id)}
                        onBlur={() => setFocusedCommentId(null)}
                        onChangeText={(text) => setExerciseComments((prev) => ({ ...prev, [exercise.id]: text }))}
                        onSubmitEditing={Keyboard.dismiss}                      />
                    </View>
                  );
                })
              )}
            </ScrollView>

            <Pressable style={[styles.stopBtn, { backgroundColor: accent }]} onPress={stopSession}>
              <ThemedText style={styles.stopBtnText}>Ukončit cvičení</ThemedText>
            </Pressable>
          </ThemedView>
        </Modal>

        <Modal visible={summaryVisible} animationType="slide" presentationStyle="fullScreen">
          <ThemedView style={[styles.sessionWrapper, { backgroundColor: cardBg, padding: 20, paddingTop: 80 }]}>
            <ThemedText type="title" style={styles.sessionTitle}>Skvělá práce!</ThemedText>
            
            <View style={[styles.summaryStats, { marginTop: 30}]}>
              <View style={styles.statCard}>
                <View style={styles.statValueRow}>
                  <ThemedText style={[styles.statValue, { color: accent }]}>
                    {plan.reduce((sum, ex) => sum + ex.sets.filter(s => s.completed).reduce((s, set) => s + set.weight, 0), 0).toFixed(1)}
                  </ThemedText>
                  <ThemedText style={[styles.statUnit, { color: accent }]}>kg</ThemedText>
                </View>
                <ThemedText style={styles.statLabel}>Celková váha</ThemedText>
              </View>
              
              <View style={styles.statCard}>
                <View style={styles.statValueRow}>
                  <ThemedText style={[styles.statValue, { color: accent }]}>
                    {plan.reduce((sum, ex) => sum + ex.sets.filter(s => s.completed).reduce((s, set) => s + set.reps, 0), 0)}
                  </ThemedText>
                  <ThemedText style={[styles.statUnit, { color: accent }]}>x</ThemedText>
                </View>
                <ThemedText style={styles.statLabel}>Opakování</ThemedText>
              </View>
              
              <View style={styles.statCard}>
                <ThemedText style={[styles.statValue, { color: accent }]}>{formatDuration(elapsed)}</ThemedText>
                <ThemedText style={styles.statLabel}>Čas</ThemedText>
              </View>
            </View>

            <ScrollView style={{ flex: 1 }} scrollEnabled={true}>
              <View style={{ gap: 8, marginTop: 20, paddingHorizontal: 20 }}>
                <ThemedText type="defaultSemiBold">Jak ses při tréninku cítil?</ThemedText>
                <TextInput
                  style={[
                    styles.workoutCommentInput,
                    { backgroundColor: inputBg, borderColor: focusedSummaryComment ? accent : borderColor, color: isDark ? '#f3f4f6' : '#111827' },
                  ]}
                  value={workoutComment}
                  placeholder="Napiš jak se ti trénink líbil..."
                  placeholderTextColor={isDark ? '#9ca3af' : '#9ca3af'}
                  multiline
                  numberOfLines={4}
                  returnKeyType="default"
                  onFocus={() => setFocusedSummaryComment(true)}
                  onBlur={() => setFocusedSummaryComment(false)}
                  onChangeText={setWorkoutComment}
                />
              </View>
            </ScrollView>

            <Pressable style={[styles.stopBtn, { backgroundColor: accent }]} onPress={finishWorkout}>
              <ThemedText style={styles.stopBtnText}>Uložit trénink</ThemedText>
            </Pressable>
          </ThemedView>
        </Modal>
      </ThemedView>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  screenWrapper: {
    flex: 1,
    paddingTop: 32,
    position: 'relative',
  },
  screen: {
    flex: 1,
  },
  screenContent: {
    paddingHorizontal: 20,
    paddingVertical: 20,
    gap: 12,
    paddingBottom: 20,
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
    marginTop: 0,
    borderRadius: 18,
    padding: 16,
    gap: 12,
    position: 'relative',
    borderWidth: 1,
  },
  planHeader: {
    gap: 4,
  },
  startBtn: {
    marginTop: 8,
    alignSelf: 'flex-start',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 12,
  },
  startBtnText: {
    color: '#fff',
    fontWeight: '600',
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
  inputField: {
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 10,
    paddingVertical: 8,
    width: 90,
    fontSize: 16,
    color: '#111827',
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
  sessionWrapper: {
    flex: 1,
    padding: 20,
    paddingTop: 80,
    gap: 12,
  },
  sessionTitle: {
    textAlign: 'center',
  },
  sessionTimer: {
    fontSize: 48,
    fontWeight: '700',
    textAlign: 'center',
    paddingTop: 30,
  },
  sessionSub: {
    textAlign: 'center',
    color: '#6b7280',
  },
  sessionList: {
    gap: 10,
    paddingVertical: 10,
    paddingBottom: 300,
  },
  sessionExercise: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    gap: 6,
  },
  sessionSetRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 8,
    borderRadius: 8,
    backgroundColor: 'rgba(0,0,0,0.02)',
  },
  sessionSetLabel: {
    color: '#6b7280',
    fontSize: 14,
  },
  sessionSetValue: {
    fontWeight: '600',
  },
  sessionSetControls: {
    flexDirection: 'row',
    gap: 6,
    marginLeft: 'auto',
  },
  sessionSetInput: {
    alignItems: 'center',
    gap: 2,
  },
  sessionInputLabel: {
    color: '#6b7280',
  },
  sessionInputField: {
    borderWidth: 1,
    borderRadius: 8,
    paddingHorizontal: 8,
    paddingVertical: 4,
    width: 50,
    fontSize: 14,
    textAlign: 'center',
  },
  stopBtn: {
    marginTop: 'auto',
    paddingVertical: 14,
    borderRadius: 14,
  },
  stopBtnText: {
    color: '#fff',
    textAlign: 'center',
    fontWeight: '700',
    fontSize: 16,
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
    zIndex: 100,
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
  commentInput: {
    borderWidth: 1,
    borderRadius: 10,
    padding: 10,
    marginTop: 8,
    minHeight: 60,
    textAlignVertical: 'top',
  },
  exerciseComment: {
    borderWidth: 1,
    borderRadius: 10,
    padding: 10,
    marginTop: 8,
  },
  commentText: {
    fontSize: 14,
    fontStyle: 'italic',
    color: '#6b7280',
  },
  summaryStats: {
    flexDirection: 'row',
    gap: 12,
    justifyContent: 'space-around',
    paddingHorizontal: 20,
  },
  statCard: { 
    flex: 1,
    alignItems: 'center',
    gap: 4,
  },
  statValueRow: {
    flexDirection: 'row',
    alignItems: 'baseline',
    gap: 4,
  },
  statValue: {
    fontSize: 25,
    fontWeight: '700',
  },
  statUnit: {
    fontSize: 14,
    fontWeight: '600',
  },
  statLabel: {
    fontSize: 12,
    color: '#6b7280',
    textAlign: 'center',
  },
  workoutCommentInput: {
    borderWidth: 1,
    borderRadius: 12,
    padding: 12,
    minHeight: 100,
    textAlignVertical: 'top',
  },
});

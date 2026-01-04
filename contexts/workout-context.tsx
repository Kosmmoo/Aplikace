import React, { createContext, useContext, useMemo, useState } from 'react';

export type ExerciseSet = {
  id: string;
  reps: number;
  weight: number;
  completed: boolean;
};

export type Exercise = {
  id: string;
  name: string;
  sets: ExerciseSet[];
  comment?: string;
};

export type DayItem = {
  key: string;
  day: string;
  label: string;
};

type ProgressPoint = {
  label: string;
  weight: number;
  reps: number;
};

export type WorkoutSession = {
  id: string;
  date: string;
  dayKey: string;
  totalWeight: number;
  totalReps: number;
  comment: string;
  exercises: Exercise[];
};

type WorkoutContextValue = {
  week: DayItem[];
  plans: Record<string, Exercise[]>;
  setPlans: React.Dispatch<React.SetStateAction<Record<string, Exercise[]>>>;
  progressData: ProgressPoint[];
  workoutHistory: WorkoutSession[];
  addWorkoutSession: (session: WorkoutSession) => void;
};

const WorkoutContext = createContext<WorkoutContextValue | undefined>(undefined);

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

function createInitialPlans(week: DayItem[]): Record<string, Exercise[]> {
  if (week.length === 0) return {};
  return {
    [week[0].key]: [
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
  };
}

function aggregateProgress(plans: Record<string, Exercise[]>, week: DayItem[]): ProgressPoint[] {
  return week.map((day) => {
    const exercises = plans[day.key] ?? [];
    const totals = exercises.reduce(
      (acc, ex) => {
        ex.sets.forEach((set) => {
          // Počítej jen zaškrtnuté sady (completed = true)
          if (set.completed) {
            acc.weight += set.weight;
            acc.reps += set.reps;
          }
        });
        return acc;
      },
      { weight: 0, reps: 0 }
    );
    return { label: day.day, ...totals };
  });
}

export function WorkoutProvider({ children }: { children: React.ReactNode }) {
  const week = useMemo(() => buildWeek(), []);
  const [plans, setPlans] = useState<Record<string, Exercise[]>>(() => createInitialPlans(week));
  const [workoutHistory, setWorkoutHistory] = useState<WorkoutSession[]>([]);
  const progressData = useMemo(() => aggregateProgress(plans, week), [plans, week]);

  const addWorkoutSession = (session: WorkoutSession) => {
    setWorkoutHistory((prev) => [session, ...prev]);
  };

  return (
    <WorkoutContext.Provider value={{ week, plans, setPlans, progressData, workoutHistory, addWorkoutSession }}>
      {children}
    </WorkoutContext.Provider>
  );
}

export function useWorkouts() {
  const ctx = useContext(WorkoutContext);
  if (!ctx) throw new Error('useWorkouts must be used within WorkoutProvider');
  return ctx;
}

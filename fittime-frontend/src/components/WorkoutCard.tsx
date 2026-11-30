import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { WorkoutResult } from '@/types';
import { colors, radius, spacing, typography } from '@/constants/theme';

interface WorkoutCardProps {
  workout: WorkoutResult;
  onDelete: () => void;
}

export function WorkoutCard({ workout, onDelete }: WorkoutCardProps) {
  const dateLabel = new Date(workout.performedAt).toLocaleDateString('uk-UA', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });

  const metrics = [
    workout.sets && `${workout.sets} підходи`,
    workout.reps && `${workout.reps} повторень`,
    workout.weightKg && `${workout.weightKg} кг`,
    workout.durationMin && `${workout.durationMin} хв`,
  ].filter(Boolean);

  return (
    <View style={styles.card}>
      <View style={styles.headerRow}>
        <Text style={styles.exercise}>{workout.exerciseType}</Text>
        <Text style={styles.date}>{dateLabel}</Text>
      </View>

      {metrics.length > 0 && <Text style={styles.metrics}>{metrics.join(' · ')}</Text>}
      {workout.notes && <Text style={styles.notes}>{workout.notes}</Text>}

      <Pressable onPress={onDelete} hitSlop={8} style={styles.deleteButton}>
        <Text style={styles.deleteText}>Видалити</Text>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    padding: spacing.md,
    marginBottom: spacing.md,
    borderWidth: 1,
    borderColor: colors.border,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  exercise: {
    ...typography.h2,
    fontSize: 17,
  },
  date: {
    ...typography.caption,
  },
  metrics: {
    ...typography.body,
    color: colors.accent,
    marginBottom: spacing.xs,
  },
  notes: {
    ...typography.caption,
    marginBottom: spacing.sm,
  },
  deleteButton: {
    alignSelf: 'flex-start',
    marginTop: spacing.xs,
  },
  deleteText: {
    color: colors.danger,
    fontSize: 13,
    fontWeight: '600',
  },
});

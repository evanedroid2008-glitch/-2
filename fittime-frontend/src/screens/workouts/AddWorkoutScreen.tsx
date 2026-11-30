import React, { useState } from 'react';
import { KeyboardAvoidingView, Platform, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { workoutsApi } from '@/api/workouts.api';
import { getErrorMessage } from '@/api/client';
import { Button } from '@/components/Button';
import { InputField } from '@/components/InputField';
import { colors, spacing, typography } from '@/constants/theme';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { WorkoutsStackParamList } from '@/navigation/AppTabs';

type Props = NativeStackScreenProps<WorkoutsStackParamList, 'AddWorkout'>;

export function AddWorkoutScreen({ navigation }: Props) {
  const [exerciseType, setExerciseType] = useState('');
  const [sets, setSets] = useState('');
  const [reps, setReps] = useState('');
  const [weightKg, setWeightKg] = useState('');
  const [durationMin, setDurationMin] = useState('');
  const [notes, setNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async () => {
    setError(null);

    if (!exerciseType.trim()) {
      setError("Вкажіть тип вправи");
      return;
    }

    setIsSubmitting(true);
    try {
      await workoutsApi.create({
        exerciseType: exerciseType.trim(),
        performedAt: new Date().toISOString(),
        sets: sets ? Number(sets) : undefined,
        reps: reps ? Number(reps) : undefined,
        weightKg: weightKg ? Number(weightKg) : undefined,
        durationMin: durationMin ? Number(durationMin) : undefined,
        notes: notes.trim() || undefined,
      });
      navigation.goBack();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.flex}
      >
        <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
          <Text style={typography.h1}>Новий результат</Text>
          <Text style={[typography.caption, styles.subtitle]}>
            Зафіксуйте показники сьогоднішнього тренування
          </Text>

          <InputField
            label="Тип вправи"
            placeholder="Наприклад: присідання зі штангою"
            value={exerciseType}
            onChangeText={setExerciseType}
          />

          <View style={styles.row}>
            <View style={styles.rowItem}>
              <InputField
                label="Підходи"
                placeholder="3"
                keyboardType="number-pad"
                value={sets}
                onChangeText={setSets}
              />
            </View>
            <View style={styles.rowItem}>
              <InputField
                label="Повторення"
                placeholder="10"
                keyboardType="number-pad"
                value={reps}
                onChangeText={setReps}
              />
            </View>
          </View>

          <View style={styles.row}>
            <View style={styles.rowItem}>
              <InputField
                label="Вага, кг"
                placeholder="60"
                keyboardType="decimal-pad"
                value={weightKg}
                onChangeText={setWeightKg}
              />
            </View>
            <View style={styles.rowItem}>
              <InputField
                label="Тривалість, хв"
                placeholder="45"
                keyboardType="number-pad"
                value={durationMin}
                onChangeText={setDurationMin}
              />
            </View>
          </View>

          <InputField
            label="Нотатки"
            placeholder="Самопочуття, техніка, коментарі..."
            multiline
            numberOfLines={3}
            style={styles.notesInput}
            value={notes}
            onChangeText={setNotes}
          />

          {error && <Text style={styles.error}>{error}</Text>}

          <Button title="Зберегти результат" onPress={handleSubmit} loading={isSubmitting} />
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  flex: {
    flex: 1,
  },
  content: {
    padding: spacing.lg,
  },
  subtitle: {
    marginTop: spacing.xs,
    marginBottom: spacing.lg,
  },
  row: {
    flexDirection: 'row',
    gap: spacing.md,
  },
  rowItem: {
    flex: 1,
  },
  notesInput: {
    minHeight: 80,
    textAlignVertical: 'top',
  },
  error: {
    color: colors.danger,
    marginBottom: spacing.md,
  },
});

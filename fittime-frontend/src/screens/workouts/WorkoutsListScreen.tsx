import React, { useCallback, useState } from 'react';
import { Alert, FlatList, Pressable, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { workoutsApi } from '@/api/workouts.api';
import { getErrorMessage } from '@/api/client';
import { WorkoutResult } from '@/types';
import { LoadingView } from '@/components/LoadingView';
import { ErrorView } from '@/components/ErrorView';
import { EmptyState } from '@/components/EmptyState';
import { WorkoutCard } from '@/components/WorkoutCard';
import { colors, radius, spacing, typography } from '@/constants/theme';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { WorkoutsStackParamList } from '@/navigation/AppTabs';

type Props = NativeStackScreenProps<WorkoutsStackParamList, 'WorkoutsList'>;

type ScreenState =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'ready'; workouts: WorkoutResult[] };

export function WorkoutsListScreen({ navigation }: Props) {
  const [state, setState] = useState<ScreenState>({ status: 'loading' });
  const [isRefreshing, setIsRefreshing] = useState(false);

  const loadWorkouts = useCallback(async (isRefresh = false) => {
    if (isRefresh) setIsRefreshing(true);
    else setState({ status: 'loading' });

    try {
      const workouts = await workoutsApi.listMy();
      setState({ status: 'ready', workouts });
    } catch (err) {
      setState({ status: 'error', message: getErrorMessage(err) });
    } finally {
      setIsRefreshing(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadWorkouts();
    }, [loadWorkouts])
  );

  const handleDelete = (workout: WorkoutResult) => {
    Alert.alert('Видалити результат?', workout.exerciseType, [
      { text: 'Скасувати', style: 'cancel' },
      {
        text: 'Видалити',
        style: 'destructive',
        onPress: async () => {
          try {
            await workoutsApi.remove(workout.id);
            await loadWorkouts();
          } catch (err) {
            Alert.alert('Помилка', getErrorMessage(err));
          }
        },
      },
    ]);
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <View style={styles.header}>
        <Text style={typography.h1}>Мої результати</Text>
        <Pressable
          style={styles.addButton}
          onPress={() => navigation.navigate('AddWorkout')}
          hitSlop={8}
        >
          <Text style={styles.addButtonText}>+ Додати</Text>
        </Pressable>
      </View>

      {state.status === 'loading' && <LoadingView label="Завантажуємо результати..." />}

      {state.status === 'error' && (
        <ErrorView message={state.message} onRetry={() => loadWorkouts()} />
      )}

      {state.status === 'ready' && state.workouts.length === 0 && (
        <EmptyState
          icon="💪"
          title="Ще немає результатів"
          subtitle="Додайте перший запис про тренування, щоб бачити свій прогрес"
        />
      )}

      {state.status === 'ready' && state.workouts.length > 0 && (
        <FlatList
          data={state.workouts}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl
              refreshing={isRefreshing}
              onRefresh={() => loadWorkouts(true)}
              tintColor={colors.accent}
            />
          }
          renderItem={({ item }) => (
            <WorkoutCard workout={item} onDelete={() => handleDelete(item)} />
          )}
        />
      )}
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  header: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.sm,
  },
  addButton: {
    backgroundColor: colors.accent,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
    borderRadius: radius.pill,
  },
  addButtonText: {
    color: colors.background,
    fontWeight: '700',
    fontSize: 13,
  },
  listContent: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xl,
  },
});

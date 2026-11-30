import React, { useCallback, useState } from 'react';
import { FlatList, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { sessionsApi } from '@/api/sessions.api';
import { getErrorMessage } from '@/api/client';
import { GymSession } from '@/types';
import { LoadingView } from '@/components/LoadingView';
import { ErrorView } from '@/components/ErrorView';
import { EmptyState } from '@/components/EmptyState';
import { SessionCard } from '@/components/SessionCard';
import { colors, spacing, typography } from '@/constants/theme';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { SessionsStackParamList } from '@/navigation/AppTabs';

type Props = NativeStackScreenProps<SessionsStackParamList, 'SessionsList'>;

type ScreenState =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'ready'; sessions: GymSession[] };

export function SessionsListScreen({ navigation }: Props) {
  const [state, setState] = useState<ScreenState>({ status: 'loading' });
  const [isRefreshing, setIsRefreshing] = useState(false);

  const loadSessions = useCallback(async (isRefresh = false) => {
    if (isRefresh) setIsRefreshing(true);
    else setState({ status: 'loading' });

    try {
      const sessions = await sessionsApi.list();
      setState({ status: 'ready', sessions });
    } catch (err) {
      setState({ status: 'error', message: getErrorMessage(err) });
    } finally {
      setIsRefreshing(false);
    }
  }, []);

  // Оновлюємо розклад щоразу, коли екран знову у фокусі
  // (наприклад, після повернення з деталей чи бронювання)
  useFocusEffect(
    useCallback(() => {
      loadSessions();
    }, [loadSessions])
  );

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <View style={styles.header}>
        <Text style={typography.h1}>Розклад</Text>
        <Text style={[typography.caption, styles.headerSubtitle]}>
          Оберіть тренування та забронюйте місце
        </Text>
      </View>

      {state.status === 'loading' && <LoadingView label="Завантажуємо розклад..." />}

      {state.status === 'error' && (
        <ErrorView message={state.message} onRetry={() => loadSessions()} />
      )}

      {state.status === 'ready' && state.sessions.length === 0 && (
        <EmptyState
          icon="📅"
          title="Немає запланованих сесій"
          subtitle="Розклад поки порожній. Спробуйте перевірити пізніше."
        />
      )}

      {state.status === 'ready' && state.sessions.length > 0 && (
        <FlatList
          data={state.sessions}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl
              refreshing={isRefreshing}
              onRefresh={() => loadSessions(true)}
              tintColor={colors.accent}
            />
          }
          renderItem={({ item }) => (
            <SessionCard
              session={item}
              onPress={() => navigation.navigate('SessionDetail', { sessionId: item.id })}
            />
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
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.md,
    paddingBottom: spacing.sm,
  },
  headerSubtitle: {
    marginTop: spacing.xs,
  },
  listContent: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xl,
  },
});

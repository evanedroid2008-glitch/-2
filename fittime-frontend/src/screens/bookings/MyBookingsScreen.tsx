import React, { useCallback, useState } from 'react';
import { Alert, FlatList, Pressable, RefreshControl, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { bookingsApi } from '@/api/bookings.api';
import { getErrorMessage } from '@/api/client';
import { Booking } from '@/types';
import { LoadingView } from '@/components/LoadingView';
import { ErrorView } from '@/components/ErrorView';
import { EmptyState } from '@/components/EmptyState';
import { colors, radius, spacing, typography } from '@/constants/theme';

type ScreenState =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'ready'; bookings: Booking[] };

const STATUS_LABELS: Record<Booking['status'], string> = {
  CONFIRMED: 'Заброньовано',
  CANCELLED: 'Скасовано',
  COMPLETED: 'Завершено',
  NO_SHOW: 'Пропущено',
};

export function MyBookingsScreen() {
  const [state, setState] = useState<ScreenState>({ status: 'loading' });
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [cancellingId, setCancellingId] = useState<string | null>(null);

  const loadBookings = useCallback(async (isRefresh = false) => {
    if (isRefresh) setIsRefreshing(true);
    else setState({ status: 'loading' });

    try {
      const bookings = await bookingsApi.listMy();
      setState({ status: 'ready', bookings });
    } catch (err) {
      setState({ status: 'error', message: getErrorMessage(err) });
    } finally {
      setIsRefreshing(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadBookings();
    }, [loadBookings])
  );

  const handleCancel = (booking: Booking) => {
    Alert.alert('Скасувати бронювання?', booking.session.title, [
      { text: 'Ні', style: 'cancel' },
      {
        text: 'Так, скасувати',
        style: 'destructive',
        onPress: async () => {
          setCancellingId(booking.id);
          try {
            await bookingsApi.cancel(booking.id);
            await loadBookings();
          } catch (err) {
            Alert.alert('Помилка', getErrorMessage(err));
          } finally {
            setCancellingId(null);
          }
        },
      },
    ]);
  };

  return (
    <SafeAreaView style={styles.safeArea} edges={['top']}>
      <View style={styles.header}>
        <Text style={typography.h1}>Мої бронювання</Text>
      </View>

      {state.status === 'loading' && <LoadingView label="Завантажуємо бронювання..." />}

      {state.status === 'error' && (
        <ErrorView message={state.message} onRetry={() => loadBookings()} />
      )}

      {state.status === 'ready' && state.bookings.length === 0 && (
        <EmptyState
          icon="🗓️"
          title="Поки немає бронювань"
          subtitle="Перейдіть у розклад і забронюйте своє перше тренування"
        />
      )}

      {state.status === 'ready' && state.bookings.length > 0 && (
        <FlatList
          data={state.bookings}
          keyExtractor={(item) => item.id}
          contentContainerStyle={styles.listContent}
          refreshControl={
            <RefreshControl
              refreshing={isRefreshing}
              onRefresh={() => loadBookings(true)}
              tintColor={colors.accent}
            />
          }
          renderItem={({ item }) => (
            <View style={styles.card}>
              <View style={styles.cardHeader}>
                <Text style={styles.sessionTitle}>{item.session.title}</Text>
                <View
                  style={[
                    styles.statusBadge,
                    item.status === 'CONFIRMED' && styles.statusConfirmed,
                    item.status === 'CANCELLED' && styles.statusCancelled,
                  ]}
                >
                  <Text style={styles.statusText}>{STATUS_LABELS[item.status]}</Text>
                </View>
              </View>

              <Text style={styles.time}>
                {new Date(item.session.startTime).toLocaleDateString('uk-UA', {
                  day: '2-digit',
                  month: 'short',
                })}
                ,{' '}
                {new Date(item.session.startTime).toLocaleTimeString('uk-UA', {
                  hour: '2-digit',
                  minute: '2-digit',
                })}
              </Text>

              {item.status === 'CONFIRMED' && (
                <Pressable onPress={() => handleCancel(item)} hitSlop={8} style={styles.cancelButton}>
                  <Text style={styles.cancelText}>
                    {cancellingId === item.id ? 'Скасовуємо...' : 'Скасувати'}
                  </Text>
                </Pressable>
              )}
            </View>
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
  listContent: {
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xl,
  },
  card: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    marginBottom: spacing.md,
  },
  cardHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  sessionTitle: {
    ...typography.h2,
    fontSize: 17,
    flexShrink: 1,
  },
  statusBadge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    borderRadius: radius.pill,
    backgroundColor: colors.surfaceAlt,
  },
  statusConfirmed: {
    backgroundColor: 'rgba(198, 255, 61, 0.15)',
  },
  statusCancelled: {
    backgroundColor: 'rgba(255, 107, 107, 0.15)',
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
    color: colors.textPrimary,
  },
  time: {
    ...typography.caption,
    marginBottom: spacing.sm,
  },
  cancelButton: {
    alignSelf: 'flex-start',
  },
  cancelText: {
    color: colors.danger,
    fontSize: 13,
    fontWeight: '600',
  },
});

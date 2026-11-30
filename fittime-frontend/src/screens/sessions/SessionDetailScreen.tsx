import React, { useCallback, useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { sessionsApi } from '@/api/sessions.api';
import { bookingsApi } from '@/api/bookings.api';
import { getErrorMessage } from '@/api/client';
import { GymSession } from '@/types';
import { LoadingView } from '@/components/LoadingView';
import { ErrorView } from '@/components/ErrorView';
import { Button } from '@/components/Button';
import { colors, radius, spacing, typography } from '@/constants/theme';
import type { NativeStackScreenProps } from '@react-navigation/native-stack';
import type { SessionsStackParamList } from '@/navigation/AppTabs';

type Props = NativeStackScreenProps<SessionsStackParamList, 'SessionDetail'>;

type ScreenState =
  | { status: 'loading' }
  | { status: 'error'; message: string }
  | { status: 'ready'; session: GymSession };

export function SessionDetailScreen({ route, navigation }: Props) {
  const { sessionId } = route.params;
  const [state, setState] = useState<ScreenState>({ status: 'loading' });
  const [isBooking, setIsBooking] = useState(false);
  const [bookingError, setBookingError] = useState<string | null>(null);
  const [bookingSuccess, setBookingSuccess] = useState(false);

  const loadSession = useCallback(async () => {
    setState({ status: 'loading' });
    try {
      const session = await sessionsApi.getById(sessionId);
      setState({ status: 'ready', session });
    } catch (err) {
      setState({ status: 'error', message: getErrorMessage(err) });
    }
  }, [sessionId]);

  useFocusEffect(
    useCallback(() => {
      loadSession();
      setBookingSuccess(false);
    }, [loadSession])
  );

  const handleBook = async () => {
    setBookingError(null);
    setIsBooking(true);
    try {
      await bookingsApi.create(sessionId);
      setBookingSuccess(true);
      await loadSession();
    } catch (err) {
      setBookingError(getErrorMessage(err));
    } finally {
      setIsBooking(false);
    }
  };

  if (state.status === 'loading') {
    return (
      <SafeAreaView style={styles.safeArea}>
        <LoadingView label="Завантажуємо деталі сесії..." />
      </SafeAreaView>
    );
  }

  if (state.status === 'error') {
    return (
      <SafeAreaView style={styles.safeArea}>
        <ErrorView message={state.message} onRetry={loadSession} />
      </SafeAreaView>
    );
  }

  const { session } = state;
  const isFull = session.availableSpots <= 0;
  const start = new Date(session.startTime);
  const end = new Date(session.endTime);

  return (
    <SafeAreaView style={styles.safeArea}>
      <ScrollView contentContainerStyle={styles.content}>
        <Text style={styles.discipline}>{session.discipline}</Text>
        <Text style={typography.h1}>{session.title}</Text>

        {session.description && (
          <Text style={[typography.body, styles.description]}>{session.description}</Text>
        )}

        <View style={styles.infoCard}>
          <InfoRow
            label="Дата й час"
            value={`${start.toLocaleDateString('uk-UA', {
              day: '2-digit',
              month: 'long',
            })}, ${start.toLocaleTimeString('uk-UA', {
              hour: '2-digit',
              minute: '2-digit',
            })} – ${end.toLocaleTimeString('uk-UA', { hour: '2-digit', minute: '2-digit' })}`}
          />
          {session.location && <InfoRow label="Локація" value={session.location} />}
          {session.trainer && <InfoRow label="Тренер" value={session.trainer.fullName} />}
          <InfoRow
            label="Вільні місця"
            value={`${session.availableSpots} із ${session.capacity}`}
            valueColor={isFull ? colors.danger : colors.accent}
          />
        </View>

        {bookingSuccess && (
          <Text style={styles.success}>Місце успішно заброньовано! ✅</Text>
        )}
        {bookingError && <Text style={styles.error}>{bookingError}</Text>}

        <Button
          title={isFull ? 'Немає вільних місць' : 'Забронювати місце'}
          onPress={handleBook}
          loading={isBooking}
          disabled={isFull}
        />
      </ScrollView>
    </SafeAreaView>
  );
}

function InfoRow({
  label,
  value,
  valueColor,
}: {
  label: string;
  value: string;
  valueColor?: string;
}) {
  return (
    <View style={styles.infoRow}>
      <Text style={styles.infoLabel}>{label}</Text>
      <Text style={[styles.infoValue, Boolean(valueColor) && { color: valueColor }]}>{value}</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: colors.background,
  },
  content: {
    padding: spacing.lg,
  },
  discipline: {
    ...typography.caption,
    color: colors.accent,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginBottom: spacing.xs,
  },
  description: {
    color: colors.textSecondary,
    marginTop: spacing.sm,
    marginBottom: spacing.lg,
  },
  infoCard: {
    backgroundColor: colors.surface,
    borderRadius: radius.lg,
    borderWidth: 1,
    borderColor: colors.border,
    padding: spacing.md,
    marginBottom: spacing.lg,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingVertical: spacing.sm,
    borderBottomWidth: 1,
    borderBottomColor: colors.border,
  },
  infoLabel: {
    ...typography.caption,
  },
  infoValue: {
    ...typography.body,
    fontWeight: '600',
  },
  success: {
    color: colors.success,
    textAlign: 'center',
    marginBottom: spacing.md,
  },
  error: {
    color: colors.danger,
    textAlign: 'center',
    marginBottom: spacing.md,
  },
});

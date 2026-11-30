import React from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { GymSession } from '@/types';
import { colors, radius, spacing, typography } from '@/constants/theme';

interface SessionCardProps {
  session: GymSession;
  onPress: () => void;
}

function formatTimeRange(startTime: string, endTime: string) {
  const start = new Date(startTime);
  const end = new Date(endTime);
  const dateLabel = start.toLocaleDateString('uk-UA', { day: '2-digit', month: 'short' });
  const startLabel = start.toLocaleTimeString('uk-UA', { hour: '2-digit', minute: '2-digit' });
  const endLabel = end.toLocaleTimeString('uk-UA', { hour: '2-digit', minute: '2-digit' });
  return `${dateLabel}, ${startLabel}–${endLabel}`;
}

export function SessionCard({ session, onPress }: SessionCardProps) {
  const isFull = session.availableSpots <= 0;

  return (
    <Pressable
      onPress={onPress}
      style={({ pressed }) => [styles.card, pressed && styles.pressed]}
    >
      <View style={styles.headerRow}>
        <Text style={styles.discipline}>{session.discipline}</Text>
        <View style={[styles.badge, isFull ? styles.badgeFull : styles.badgeOpen]}>
          <Text style={[styles.badgeText, isFull ? styles.badgeTextFull : styles.badgeTextOpen]}>
            {isFull ? 'Немає місць' : `${session.availableSpots} вільно`}
          </Text>
        </View>
      </View>

      <Text style={styles.title}>{session.title}</Text>
      <Text style={styles.time}>{formatTimeRange(session.startTime, session.endTime)}</Text>

      <View style={styles.footerRow}>
        {session.trainer && <Text style={styles.trainer}>Тренер: {session.trainer.fullName}</Text>}
        {session.location && <Text style={styles.location}>{session.location}</Text>}
      </View>
    </Pressable>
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
  pressed: {
    opacity: 0.85,
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: spacing.xs,
  },
  discipline: {
    ...typography.caption,
    color: colors.accent,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  badge: {
    paddingHorizontal: spacing.sm,
    paddingVertical: 4,
    borderRadius: radius.pill,
  },
  badgeOpen: {
    backgroundColor: 'rgba(198, 255, 61, 0.15)',
  },
  badgeFull: {
    backgroundColor: 'rgba(255, 107, 107, 0.15)',
  },
  badgeText: {
    fontSize: 12,
    fontWeight: '600',
  },
  badgeTextOpen: {
    color: colors.accent,
  },
  badgeTextFull: {
    color: colors.danger,
  },
  title: {
    ...typography.h2,
    marginBottom: spacing.xs,
  },
  time: {
    ...typography.body,
    color: colors.textSecondary,
    marginBottom: spacing.sm,
  },
  footerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
  },
  trainer: {
    ...typography.caption,
  },
  location: {
    ...typography.caption,
  },
});

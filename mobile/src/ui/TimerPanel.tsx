import { useIsFocused } from 'expo-router';
import { useEffect } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import Animated, { Easing, useAnimatedProps, useSharedValue, withTiming } from 'react-native-reanimated';
import Svg, { Circle } from 'react-native-svg';

import { t } from '../i18n';
import type { TimerCounter } from '../core/shared';
import { loadCountdown, toggleCountdown, useCountdown } from '../state/countdown';
import { Button } from './Button';
import { usePalette } from './theme';
import { useLayout } from './useLayout';

const AnimatedCircle = Animated.createAnimatedComponent(Circle);

const RADIUS = 90;
const CIRCUMFERENCE = 2 * Math.PI * RADIUS;

export function formatClock(seconds: number): string {
  const pad = (value: number) => String(value).padStart(2, '0');
  return `${pad(Math.floor(seconds / 60))}:${pad(seconds % 60)}`;
}

/** Anneau du compte à rebours et ses commandes. `compact` : à côté d'équipes. */
export function TimerPanel({ counter, compact }: { counter: TimerCounter; compact: boolean }) {
  const p = usePalette();
  const countdown = useCountdown();
  const mine = countdown.counterId === counter.id;

  const focused = useIsFocused();

  useEffect(() => {
    // Ouvrir un autre minuteur remplace celui en cours ; revenir sur le même le retrouve.
    // Seul l'écran affiché s'en charge : deux minuteurs empilés se le reprendraient sans fin.
    if (focused && !mine) loadCountdown(counter);
  }, [focused, mine, counter]);

  const total = mine ? countdown.total : counter.durationMinutes * 60;
  const remaining = mine ? countdown.remaining : total;
  const running = mine && countdown.running;
  const ratio = total > 0 ? remaining / total : 0;

  const offset = useSharedValue(CIRCUMFERENCE * (1 - ratio));
  useEffect(() => {
    offset.value = withTiming(CIRCUMFERENCE * (1 - ratio), { duration: running ? 1000 : 200, easing: Easing.linear });
  }, [offset, ratio, running]);
  const animatedProps = useAnimatedProps(() => ({ strokeDashoffset: offset.value }));

  const { lying, wide, tablet } = useLayout();
  const size = compact ? (tablet ? 220 : 150) : tablet ? 420 : lying ? 230 : 280;

  return (
    <View style={[styles.panel, compact ? styles.compact : styles.full, wide && (compact ? styles.compactWide : styles.fullWide)]}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={(running ? t.timer.pauseLabel : t.timer.startLabel)(formatClock(remaining))}
        onPress={toggleCountdown}
        style={{ width: size, height: size }}
      >
        <Svg width={size} height={size} viewBox="0 0 200 200">
          <Circle cx={100} cy={100} r={RADIUS} fill="none" stroke={p.surface} strokeWidth={12} />
          <AnimatedCircle
            cx={100}
            cy={100}
            r={RADIUS}
            fill="none"
            stroke={remaining <= 0 ? p.danger : p.primary}
            strokeWidth={12}
            strokeLinecap="round"
            strokeDasharray={CIRCUMFERENCE}
            animatedProps={animatedProps}
            transform="rotate(-90 100 100)"
          />
        </Svg>
        <View style={styles.label} pointerEvents="none">
          <Text style={[styles.time, { color: p.textStrong, fontSize: compact ? (tablet ? 50 : 34) : tablet ? 92 : 60 }]}>{formatClock(remaining)}</Text>
        </View>
      </Pressable>
      <View style={compact || wide ? styles.controlsColumn : styles.controlsRow}>
        <Button label={running ? t.timer.pause : t.timer.start} onPress={toggleCountdown} style={styles.toggle} />
        <Button label={t.common.reset} icon="reset" variant="ghost" onPress={() => loadCountdown(counter)} />
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  panel: { alignItems: 'center', justifyContent: 'center' },
  full: { flex: 1, gap: 32 },
  compact: { flexDirection: 'row', gap: 24, paddingVertical: 12 },
  // Plus large que haut : à gauche des équipes, ou l'anneau à côté de ses commandes.
  compactWide: { flexDirection: 'column', gap: 12, paddingVertical: 0, paddingHorizontal: 16 },
  fullWide: { flexDirection: 'row', gap: 48 },
  label: { ...StyleSheet.absoluteFill, alignItems: 'center', justifyContent: 'center' },
  time: { fontWeight: '800', fontVariant: ['tabular-nums'] },
  controlsRow: { flexDirection: 'row', gap: 12 },
  controlsColumn: { gap: 8 },
  toggle: { minWidth: 140 },
});

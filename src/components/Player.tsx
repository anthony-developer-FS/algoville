import React, { createContext, useContext, useEffect, useRef, useState } from 'react';
import { Animated, Easing, View } from 'react-native';
import { C, NATIVE_DRIVER } from '../theme';
import { textOn } from '../contrast';
import { Icon } from './Icon';
import { InkButton, T } from './Ink';

/** Pace multipliers. 1× is tuned so a learner can read the caption and watch the move. */
const SPEEDS = [0.5, 1, 1.5, 2];

/**
 * How long a step stays on screen at 1×, in ms.
 * Learners read roughly 200 words a minute (~300 ms a word), plus time to watch the actors move
 * before reading, so a long caption gets a long hold and a short one never flashes past.
 */
const WATCH_MS = 2200; // let the motion finish and register before the eye moves to the caption
const MS_PER_WORD = 300;
const MIN_HOLD_MS = 4500;

export function holdFor(caption: string, speed = 1) {
  const words = caption.trim().split(/\s+/).filter(Boolean).length;
  return Math.max(MIN_HOLD_MS, WATCH_MS + words * MS_PER_WORD) / speed;
}

/** How long actors take to travel between positions at 1×, in ms. Read by Mover. */
export const MOVE_MS = 1100;

/** Current pace, shared with every actor in the scene so motion slows down with the captions. */
const PaceContext = createContext(1);
export const PaceProvider = PaceContext.Provider;
export const usePace = () => useContext(PaceContext);

export function usePlayer(captions: string[]) {
  const n = captions.length;
  const [i, setI] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);
  const hold = holdFor(captions[i] ?? '', speed);

  useEffect(() => {
    if (!playing) return;
    if (i >= n - 1) {
      setPlaying(false);
      return;
    }
    const t = setTimeout(() => setI((v) => Math.min(v + 1, n - 1)), hold);
    return () => clearTimeout(t);
  }, [playing, i, hold, n]);

  return {
    i,
    n,
    playing,
    speed,
    /** ms the current step will stay up before auto-advancing */
    hold,
    atEnd: i === n - 1,
    play: () => {
      if (i >= n - 1) setI(0);
      setPlaying(true);
    },
    pause: () => setPlaying(false),
    next: () => {
      setPlaying(false);
      setI((v) => Math.min(v + 1, n - 1));
    },
    prev: () => {
      setPlaying(false);
      setI((v) => Math.max(v - 1, 0));
    },
    reset: () => {
      setPlaying(false);
      setI(0);
    },
    cycleSpeed: () => setSpeed((s) => SPEEDS[(SPEEDS.indexOf(s) + 1) % SPEEDS.length]),
  };
}

export type PlayerState = ReturnType<typeof usePlayer>;

/**
 * A thin fuse under the caption that burns down while a step is held, so the learner can see
 * how much reading time is left. Hidden when paused: then the step waits for them.
 */
export function ReadingFuse({ p, color }: { p: PlayerState; color: string }) {
  const v = useRef(new Animated.Value(0)).current;
  const show = p.playing && !p.atEnd;
  useEffect(() => {
    v.setValue(0);
    if (!show) return;
    const a = Animated.timing(v, { toValue: 1, duration: p.hold, easing: Easing.linear, useNativeDriver: NATIVE_DRIVER });
    a.start();
    return () => a.stop();
  }, [p.i, show, p.hold]);
  if (!show) return null;
  return (
    <View style={{ height: 5, borderRadius: 3, backgroundColor: C.dim, overflow: 'hidden', marginTop: 8 }} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
      <Animated.View
        style={{
          height: 5,
          width: '100%',
          backgroundColor: color,
          transformOrigin: 'left',
          transform: [{ scaleX: v.interpolate({ inputRange: [0, 1], outputRange: [1, 0] }) }],
        }}
      />
    </View>
  );
}

export function Controls({ p, accent }: { p: PlayerState; accent: string }) {
  return (
    <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 6, flexWrap: 'wrap' }}>
      <InkButton onPress={p.reset} label="Restart" innerStyle={{ paddingHorizontal: 10 }}>
        <Icon name="restart" />
      </InkButton>
      <InkButton onPress={p.prev} label="Previous step" disabled={p.i === 0} innerStyle={{ paddingHorizontal: 10 }}>
        <Icon name="prev" color={C.paper} />
      </InkButton>
      <InkButton onPress={p.playing ? p.pause : p.play} bg={accent} label={p.playing ? 'Pause' : 'Play'} innerStyle={{ paddingHorizontal: 22, paddingVertical: 12 }}>
        <Icon name={p.playing ? 'pause' : 'play'} size={26} color={textOn(accent, true)} />
      </InkButton>
      <InkButton onPress={p.next} label="Next step" disabled={p.atEnd} innerStyle={{ paddingHorizontal: 10 }}>
        <Icon name="next" color={C.paper} />
      </InkButton>
      <InkButton onPress={p.cycleSpeed} label={`Speed ${p.speed}x`} innerStyle={{ paddingHorizontal: 10, minWidth: 58 }}>
        <T v="bodyBold">{p.speed}×</T>
      </InkButton>
    </View>
  );
}

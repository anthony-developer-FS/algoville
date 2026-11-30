import React, { useEffect, useState } from 'react';
import { View } from 'react-native';
import { C } from '../theme';
import { Icon } from './Icon';
import { InkButton, T } from './Ink';

const SPEEDS = [0.5, 1, 2];

export function usePlayer(n: number) {
  const [i, setI] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [speed, setSpeed] = useState(1);

  useEffect(() => {
    if (!playing) return;
    if (i >= n - 1) {
      setPlaying(false);
      return;
    }
    const t = setTimeout(() => setI((v) => Math.min(v + 1, n - 1)), 1700 / speed);
    return () => clearTimeout(t);
  }, [playing, i, speed, n]);

  return {
    i,
    n,
    playing,
    speed,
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
        <Icon name={p.playing ? 'pause' : 'play'} size={26} color={C.paper} />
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

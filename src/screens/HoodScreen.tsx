import React from 'react';
import { ScrollView, StyleSheet, useWindowDimensions, View } from 'react-native';
import { Icon } from '../components/Icon';
import { InkButton, T } from '../components/Ink';
import { Reveal } from '../components/Reveal';
import { RoadMap } from '../components/RoadMap';
import { HOODS, isBuilt, stopsIn } from '../catalog';
import type { HoodId } from '../catalog';
import { BUILT_IDS, LESSONS } from '../lessons';
import { useProgress } from '../progress';
import { hoodItems } from '../roadLayout';
import { F } from '../theme';

export function HoodScreen({ hood, onOpenStop, onBack }: { hood: HoodId; onOpenStop: (id: string) => void; onBack: () => void }) {
  const { starsFor } = useProgress();
  const { width: winW } = useWindowDimensions();
  const w = Math.min(winW - 36, 720);
  const h = HOODS.find((x) => x.id === hood)!;
  const stops = stopsIn(hood);
  const stars = stops.reduce((n, x) => n + starsFor(x.id, LESSONS.find((l) => l.id === x.id)?.rounds[0].length ?? 0), 0);
  const possible = stops.filter((x) => isBuilt(x.id, BUILT_IDS)).length * 3;

  return (
    <ScrollView contentContainerStyle={styles.scroll}>
      <View style={styles.column}>
        <Reveal delay={0}>
          <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
            <InkButton onPress={onBack} label="Back to town" innerStyle={{ paddingHorizontal: 10, paddingVertical: 8, minHeight: 44 }}>
              <Icon name="back" size={20} />
              <T v="bodyBold">Town</T>
            </InkButton>
            <View style={{ flex: 1 }}>
              <T v="display" style={{ fontSize: 30, lineHeight: 34 }} accessibilityRole="header">
                {h.name}
              </T>
              <T v="small" style={{ fontFamily: F.body }}>
                {h.blurb}
              </T>
              <T v="small" style={{ fontFamily: F.body }}>
                {`${stars}\u00A0/\u00A0${possible}\u00A0stars`}
              </T>
            </View>
          </View>
        </Reveal>

        <View style={{ marginTop: 28 }}>
          <RoadMap items={hoodItems(stops)} width={w} onOpenStop={onOpenStop} />
        </View>
        <View style={{ height: 100 }} />
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scroll: { paddingHorizontal: 18, paddingTop: 26, alignItems: 'center' },
  column: { width: '100%', maxWidth: 720 },
});

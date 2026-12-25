import React, { useState } from 'react';
import { View } from 'react-native';
import { C, F } from '../theme';
import { Icon } from './Icon';
import { InkButton, InkCard, T } from './Ink';
import { Reveal } from './Reveal';

export type ExplainPage = {
  title: string;
  body: string[];
  /** A small table, first row is the header. */
  table?: string[][];
  /** A few lines of code, each with an optional note after `//`. */
  code?: string[];
  /** One line in a sticky note under the page. */
  takeaway?: string;
};

/** A short page-by-page walkthrough of a topic: one idea per page, with Back and Next. */
export function Explainer({ title, pages, accent }: { title: string; pages: ExplainPage[]; accent: string }) {
  const [i, setI] = useState(0);
  const p = pages[i];
  const last = i === pages.length - 1;
  return (
    <InkCard style={{ marginTop: 22 }}>
      <View style={{ padding: 16, gap: 12 }}>
        <View style={{ flexDirection: 'row', alignItems: 'center', justifyContent: 'space-between', gap: 8 }}>
          <T v="title" accessibilityRole="header">
            {title}
          </T>
          <T v="small" color={C.shade}>
            Page {i + 1} of {pages.length}
          </T>
        </View>
        <View style={{ flexDirection: 'row', gap: 4 }} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
          {pages.map((_, k) => (
            <View key={k} style={{ flex: 1, height: 6, borderRadius: 3, borderWidth: 1.5, borderColor: C.ink, backgroundColor: k <= i ? accent : C.paper }} />
          ))}
        </View>

        <Reveal key={i}>
          <View style={{ gap: 10 }} accessibilityLiveRegion="polite">
            <T v="title" style={{ fontSize: 22, lineHeight: 26 }}>
              {p.title}
            </T>
            {p.body.map((b, k) => (
              <T key={k} v="body">
                {b}
              </T>
            ))}
            {p.table && (
              <View style={{ borderWidth: 2.5, borderColor: C.ink, borderRadius: 12, overflow: 'hidden' }}>
                {p.table.map((row, r) => (
                  <View key={r} style={{ flexDirection: 'row', backgroundColor: r === 0 ? C.ink : r % 2 ? C.paper : '#FFF6E8', borderTopWidth: r > 1 ? 1.5 : 0, borderColor: C.dim }}>
                    {row.map((cell, c) => (
                      <T
                        key={c}
                        v={r === 0 || c === 0 ? 'small' : 'body'}
                        color={r === 0 ? C.sun : C.ink}
                        style={{ flex: c === 0 ? 1.3 : 1, paddingHorizontal: 8, paddingVertical: 6, fontSize: 14, lineHeight: 19 }}
                      >
                        {cell}
                      </T>
                    ))}
                  </View>
                ))}
              </View>
            )}
            {p.code && (
              <View style={{ backgroundColor: C.ink, borderRadius: 12, padding: 12, gap: 4 }}>
                {p.code.map((line, k) => {
                  const [src, note] = line.split('//');
                  const mono = { fontFamily: F.mono, fontSize: 13, lineHeight: 19 };
                  return (
                    <View key={k} style={{ marginTop: note !== undefined && k > 0 ? 6 : 0 }}>
                      {note !== undefined && <T style={mono} color={C.sun}>{`// ${note.trim()}`}</T>}
                      <T style={mono} color={C.paper}>
                        {src.trimEnd()}
                      </T>
                    </View>
                  );
                })}
              </View>
            )}
            {p.takeaway && (
              <View style={{ backgroundColor: '#FFF1C2', borderWidth: 2, borderColor: C.ink, borderRadius: 12, padding: 10, transform: [{ rotate: '-0.6deg' }] }}>
                <T v="bodyBold">{p.takeaway}</T>
              </View>
            )}
          </View>
        </Reveal>

        <View style={{ flexDirection: 'row', gap: 10, justifyContent: 'space-between' }}>
          <InkButton onPress={() => setI(i - 1)} disabled={i === 0} label="Previous page" innerStyle={{ minHeight: 44, paddingHorizontal: 14 }}>
            <Icon name="back" size={18} />
            <T v="bodyBold">Back</T>
          </InkButton>
          <InkButton onPress={() => setI(last ? 0 : i + 1)} bg={last ? C.paper : accent} label={last ? 'Start the pages again' : 'Next page'} innerStyle={{ minHeight: 44, paddingHorizontal: 18 }}>
            <T v="bodyBold" color={last ? C.ink : C.paper}>
              {last ? 'From the top' : 'Next'}
            </T>
            {!last && <Icon name="next" size={18} color={C.paper} />}
          </InkButton>
        </View>
      </View>
    </InkCard>
  );
}

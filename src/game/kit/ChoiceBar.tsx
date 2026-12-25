import React from 'react';
import { View } from 'react-native';
import { Icon } from '../../components/Icon';
import { InkButton, T } from '../../components/Ink';
import { C, INK_W } from '../../theme';

/** A row of big choice buttons that wraps on narrow screens. A hinted choice gets a dashed ring and an eye badge. */
export function ChoiceBar({
  choices,
  onChoose,
  disabled,
}: {
  choices: { id: string; label: string; hinted?: boolean }[];
  onChoose(id: string): void;
  disabled?: boolean;
}) {
  return (
    <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 10 }}>
      {choices.map((c) => (
        <View
          key={c.id}
          style={[
            { flexGrow: 1, flexBasis: 120, minHeight: 44, borderRadius: 20, padding: 3, borderWidth: INK_W - 1, borderColor: 'transparent' },
            c.hinted && { borderColor: C.pool, borderStyle: 'dashed' },
          ]}
        >
          <InkButton
            onPress={() => onChoose(c.id)}
            disabled={disabled}
            label={c.hinted ? `${c.label} (hint)` : c.label}
            bg={c.hinted ? C.mint : C.paper}
            innerStyle={{ minHeight: 44 }}
          >
            {c.hinted && <Icon name="eye" size={18} color={C.pool} />}
            <T v="title">{c.label}</T>
          </InkButton>
        </View>
      ))}
    </View>
  );
}

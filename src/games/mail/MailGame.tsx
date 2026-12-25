import React, { ReactNode, useEffect, useRef, useState } from 'react';
import { Animated, Easing, Pressable, View } from 'react-native';
import { Bit } from '../../components/Bit';
import { Icon } from '../../components/Icon';
import { Chip, T } from '../../components/Ink';
import { BoxNumber, HouseRow, LetterArt, MAIL_BLUE, MailboxArt, SidewalkArt, WantedCard } from '../../components/MailArt';
import { GameStage } from '../../game/GameStage';
import { ChoiceBar } from '../../game/kit/ChoiceBar';
import { useReducedMotion } from '../../game/kit/useReducedMotion';
import type { GameProps } from '../../game/types';
import { useGame } from '../../game/useGame';
import { C, NATIVE_DRIVER } from '../../theme';
import { colorOf, foundAt, mailRules, STREET, type MailMove, type MailState } from './rules';

export const MAIL_ACCENT = MAIL_BLUE;
export const MAIL_STAGE = '#E3EEF9';
const BOARD_H = 300;
const SIDEWALK = 22;
const FIRST_TIP = 'First time here: the letters are in no order, so start at box 0 and open the boxes one by one. Stop as soon as you see the name you want.';
const MISSING_TIP = 'This time, keep going all the way. You can only say "not here" once the last box is open.';

type Decide = 'found' | 'none';
const LABELS: Record<Decide, string> = { found: 'Found it!', none: 'Not on this street' };

const plural = (n: number, one: string, many: string) => `${n} ${n === 1 ? one : many}`;

/** Mail Street: linear search by hand. Open mailboxes in order; stop at the find, or reach the end and say "not here". */
export function MailGame({ onCleared, onWatchAgain, firstTime }: GameProps) {
  const { state, session, move, nextRound, startPractice, hint, guided } = useGame(mailRules, STREET, { firstTime });
  const reduce = useReducedMotion();
  const [w, setW] = useState(0);
  const [result, setResult] = useState<string | null>(null);
  const [slip, setSlip] = useState<MailMove | null>(null);

  const send = (m: MailMove) => {
    if (move(m)) setSlip(m);
  };

  // Turn each change into a spoken line.
  const prev = useRef(state);
  const prevPractice = useRef(session.practice);
  useEffect(() => {
    const a = prev.current;
    const wasPractice = prevPractice.current;
    prev.current = state;
    prevPractice.current = session.practice;
    if (a === state) return;
    if (a.boxes !== state.boxes) {
      setResult(wasPractice && !session.practice ? 'Nice practice! Now a real round, no hints.' : null);
      return;
    }
    if (state.finished) return setResult(null);
    if (state.k > a.k) {
      const t = a.targets[a.k];
      const at = a.opened - 1;
      const rest = a.boxes.length - a.opened;
      return setResult(
        `Found ${t}'s letter in box ${at}, after ${plural(a.opened, 'check', 'checks')}.${rest ? ` The ${plural(rest, 'box', 'boxes')} after it stay shut.` : ''} Next: ${state.targets[state.k]}'s letter.`,
      );
    }
    if (state.opened > a.opened) {
      const i = state.opened - 1;
      return setResult(`Box ${i}: ${state.boxes[i]}'s letter.`);
    }
  }, [state, session.practice]);

  const cleared = session.phase === 'cleared';
  useEffect(() => {
    if (cleared) onCleared();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cleared]);

  const playing = session.phase === 'playing';
  const mistake = session.phase === 'mistake';
  const n = state.boxes.length;
  const target = state.targets[state.k];
  const at = foundAt(state);
  const tip = guided && state.opened === 0 ? (state.k === 0 ? FIRST_TIP : MISSING_TIP) : null;
  const say = state.finished ? finishLine(state) : [result, tip].filter(Boolean).join(' ') || null;

  // Layout: mailboxes on posts along a sidewalk, letters popping up out of the open ones, Bit the carrier above.
  const slot = w > 0 ? (w - 16) / n : 0;
  const mw = Math.min(46, slot - 6);
  const mh = mw * 1.6;
  const lw = Math.min(54, slot - 2);
  const walkTop = BOARD_H - SIDEWALK - 8;
  const boxTop = walkTop - mh + 6;
  const letterTop = boxTop - lw * 0.68 - 6;
  const xOf = (i: number) => 8 + i * slot;
  const hintI = hint?.kind === 'open' ? hint.i : null;
  const slipBox = mistake && slip?.kind === 'open' ? slip.i : null;
  const focus = state.finished ? state.boxes.indexOf(state.targets[0]) : Math.min(at ?? state.opened, n - 1);
  const slipLabel = (m: MailMove) => (m.kind === 'open' ? `You tapped box ${m.i}` : `You picked: ${LABELS[m.kind]}`);

  return (
    <View style={{ gap: 14 }}>
      <GameStage
        session={session}
        instruction={mailRules.instruction(state)}
        say={say}
        accent={MAIL_ACCENT}
        stage={MAIL_STAGE}
        height={BOARD_H}
        onNextRound={nextRound}
        onPractice={startPractice}
        onWatchAgain={onWatchAgain}
      >
        <View style={{ flex: 1 }} onLayout={(e) => setW(e.nativeEvent.layout.width)}>
          {w > 0 && (
            <>
              <View style={{ position: 'absolute', left: 10, top: 10, flexDirection: 'row', gap: 6, alignItems: 'center' }} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
                {state.finished ? <Chip bg={C.paper}>All delivered</Chip> : <WantedCard name={target} color={colorOf(target)} />}
                <T v="small" color={C.shade}>
                  {state.finished ? '' : `Search ${state.k + 1} of ${state.targets.length}`}
                </T>
              </View>
              <View style={{ position: 'absolute', right: 10, top: 10, backgroundColor: C.ink, borderRadius: 10, paddingHorizontal: 10, paddingVertical: 4 }} accessibilityElementsHidden importantForAccessibility="no-hide-descendants">
                <T v="small" color={C.paper}>
                  Checks: {state.finished ? state.checksPer.reduce((x, y) => x + y, 0) : state.opened}
                </T>
              </View>

              <HouseRow left={8} slot={slot} count={n} bottom={walkTop} height={Math.round(mh + 34)} />
              <SidewalkArt x={4} y={walkTop} width={w - 8} height={SIDEWALK} />

              {state.boxes.map((name, i) => {
                const open = i < state.opened || state.finished;
                const isFind = state.finished ? name === state.targets[0] : at === i;
                const isHint = playing && hintI === i;
                const isSlip = slipBox === i;
                return (
                  <React.Fragment key={`${session.round}-${i}`}>
                    <View pointerEvents="none" style={{ position: 'absolute', left: xOf(i) + (slot - mw) / 2, top: boxTop }}>
                      <MailboxArt w={mw} open={open} hot={isSlip} dashed={isHint} done={open && !isFind} />
                    </View>
                    <View pointerEvents="none" style={{ position: 'absolute', left: xOf(i), width: slot, top: walkTop + 2, alignItems: 'center' }}>
                      <BoxNumber n={i} hot={isSlip || isFind} />
                    </View>
                    {open && (
                      <Pop key={`l${state.k}-${i}`} x={xOf(i) + (slot - lw) / 2} y={letterTop} still={reduce}>
                        <LetterArt w={lw} name={name} color={colorOf(name)} hot={isFind} faded={!isFind && state.finished} />
                      </Pop>
                    )}
                  </React.Fragment>
                );
              })}

              <View pointerEvents="none" style={{ position: 'absolute', left: Math.min(w - 44, Math.max(0, xOf(focus) + slot / 2 - 22)), top: Math.max(40, letterTop - 54) }}>
                <Bit size={44} mood={state.finished || at !== null ? 'wow' : mistake ? 'sad' : 'think'} color={MAIL_ACCENT} />
              </View>

              {/* tap targets over each mailbox, drawn last so they catch every tap */}
              {state.boxes.map((name, i) => {
                const open = i < state.opened || state.finished;
                const isHint = playing && hintI === i;
                return (
                  <Pressable
                    key={`tap${i}`}
                    onPress={() => send({ kind: 'open', i })}
                    disabled={!playing || state.finished}
                    accessibilityRole="button"
                    accessibilityLabel={`Box ${i}, ${open ? `open, ${name}'s letter` : 'closed'}${isHint ? ' (hint)' : ''}`}
                    style={{ position: 'absolute', left: xOf(i), top: letterTop, width: slot, height: walkTop + SIDEWALK - letterTop, borderRadius: 8 }}
                  >
                    {isHint && <HintEye top={boxTop - letterTop - 14} />}
                  </Pressable>
                );
              })}

              {mistake && slip && (
                <View pointerEvents="none" style={{ position: 'absolute', top: 48, left: 8, right: 8, alignItems: 'center' }}>
                  <Chip bg={C.ink} color={C.paper}>
                    {slipLabel(slip)}
                  </Chip>
                </View>
              )}
            </>
          )}
        </View>
      </GameStage>

      {playing && !state.finished && (
        <>
          <ChoiceBar
            choices={(['found', 'none'] as Decide[]).map((id) => ({ id, label: LABELS[id], hinted: hint?.kind === id }))}
            onChoose={(id) => send({ kind: id as Decide })}
          />
          <T v="small" color={C.shade} style={{ textAlign: 'center' }}>
            {state.opened === n
              ? `All ${n} boxes checked.`
              : `${plural(state.opened, 'box', 'boxes')} checked, ${plural(n - state.opened, 'box', 'boxes')} still closed. Next in line: box ${state.opened}.`}
          </T>
        </>
      )}
    </View>
  );
}

/** What the round showed: a find can stop early, but "not here" always costs every box. */
function finishLine(s: MailState): string {
  const [here, missing] = s.targets;
  const [c0, c1] = s.checksPer;
  return `${here}'s letter took ${plural(c0, 'check', 'checks')}, because it was in box ${c0 - 1}. ${missing}'s letter wasn't here, and proving that took all ${plural(c1, 'check', 'checks')}. That's the worst case: one check per box, O(n).`;
}

function HintEye({ top }: { top: number }) {
  return (
    <View style={{ position: 'absolute', top, alignSelf: 'center', backgroundColor: C.pool, borderWidth: 2, borderColor: C.ink, borderRadius: 11, width: 22, height: 22, alignItems: 'center', justifyContent: 'center' }}>
      <Icon name="eye" size={14} color={C.paper} />
    </View>
  );
}

/** A letter that pops up out of its mailbox. */
function Pop({ x, y, still, children }: { x: number; y: number; still: boolean; children: ReactNode }) {
  const t = useRef(new Animated.Value(still ? 1 : 0)).current;
  useEffect(() => {
    if (still) return;
    Animated.timing(t, { toValue: 1, duration: 360, easing: Easing.out(Easing.back(1.6)), useNativeDriver: NATIVE_DRIVER }).start();
  }, [still, t]);
  return (
    <Animated.View
      pointerEvents="none"
      style={{ position: 'absolute', left: x, top: y, opacity: t, transform: [{ translateY: t.interpolate({ inputRange: [0, 1], outputRange: [28, 0] }) }] }}
    >
      {children}
    </Animated.View>
  );
}

export type { MailState };

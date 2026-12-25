import React, { ReactNode, useEffect } from 'react';
import { AccessibilityInfo, Platform, Pressable, View } from 'react-native';
import { Bit } from '../components/Bit';
import { Icon } from '../components/Icon';
import { Chip, InkButton, InkCard, T } from '../components/Ink';
import { Reveal } from '../components/Reveal';
import { C } from '../theme';
import { textOn } from '../contrast';
import { helpOffered, type Session } from './session';

type Props = {
  session: Session;
  instruction: string;
  say: string | null;
  accent: string;
  stage: string;
  height: number;
  onNextRound(): void;
  onPractice(): void;
  onWatchAgain(): void;
  /** The line under a mistake. Practice games say they don't clear the stop. */
  goal?: string;
  children: ReactNode;
};

const CLEARED = 'Cleared with no mistakes!';

/** The shared game shell: status chips, instruction, the board, and the mistake / help / cleared cards. */
export function GameStage({ session, instruction, say, accent, stage, height, onNextRound, onPractice, onWatchAgain, goal, children }: Props) {
  const help = helpOffered(session);

  // Live regions speak on Android and web, but not on iOS, so VoiceOver gets the same lines here.
  const spoken = [instruction, say].filter(Boolean).join(' ');
  useEffect(() => {
    if (Platform.OS === 'ios' && spoken) AccessibilityInfo.announceForAccessibility(spoken);
  }, [spoken]);
  const slip = session.phase === 'mistake' ? `${help ? "This one's tricky. Want some help?" : 'Not quite!'} ${session.why ?? ''}`.trim() : null;
  useEffect(() => {
    if (Platform.OS === 'ios' && slip) AccessibilityInfo.announceForAccessibility(slip);
  }, [slip, session.mistakes]);
  useEffect(() => {
    if (Platform.OS === 'ios' && session.phase === 'cleared') AccessibilityInfo.announceForAccessibility(CLEARED);
  }, [session.phase]);
  return (
    <View style={{ gap: 12 }}>
      <View style={{ flexDirection: 'row', flexWrap: 'wrap', gap: 8, alignItems: 'center' }}>
        <Chip bg={accent}>Round {session.round}</Chip>
        <Chip>Mistakes: {session.mistakes}</Chip>
        {session.practice && <Chip bg={C.mint}>Practice round</Chip>}
      </View>

      <InkCard bg={C.paper} style={{ alignSelf: 'stretch' }}>
        <View style={{ padding: 12, gap: 4 }} accessibilityLiveRegion="polite">
          <T v="title">{instruction}</T>
          {say ? <T v="body">{say}</T> : null}
          {session.practice && <T v="small" color={C.shade}>Hints on. This round doesn't clear the stop.</T>}
        </View>
      </InkCard>

      <InkCard bg={stage} style={{ height: height + 8 }}>
        <View style={{ height }}>{children}</View>
      </InkCard>

      {session.phase === 'mistake' && (
        <Reveal>
          <InkCard bg={C.paper}>
            <View style={{ padding: 14, gap: 10 }} accessibilityLiveRegion="polite">
              <View style={{ flexDirection: 'row', gap: 12, alignItems: 'center' }}>
                <Bit size={64} mood="sad" />
                <View style={{ flex: 1 }}>
                  <T v="title">{help ? "This one's tricky. Want some help?" : 'Not quite!'}</T>
                </View>
              </View>
              {session.why ? <T v="bodyBold">{session.why}</T> : null}
              <T v="body" color={C.shade}>
                {goal ?? 'Nothing is lost. You need one round with no mistakes to clear this stop.'}
              </T>
              {help && (
                <View style={{ gap: 8 }}>
                  <InkButton onPress={onWatchAgain} label="Watch it again" innerStyle={{ minHeight: 44 }}>
                    <Icon name="restart" size={20} />
                    <T v="bodyBold">Watch it again</T>
                  </InkButton>
                  <InkButton onPress={onPractice} label="Practice with hints" bg={C.pool} innerStyle={{ minHeight: 44 }}>
                    <Icon name="eye" size={20} color={textOn(C.pool)} />
                    <T v="bodyBold" color={textOn(C.pool)}>Practice with hints</T>
                  </InkButton>
                </View>
              )}
              {help ? (
                <Pressable onPress={onNextRound} accessibilityRole="button" accessibilityLabel="Just try a new round" style={{ minHeight: 44, alignItems: 'center', justifyContent: 'center' }}>
                  <T v="bodyBold" style={{ textDecorationLine: 'underline' }}>Just try a new round</T>
                </Pressable>
              ) : (
                <InkButton onPress={onNextRound} label="Try a new round" bg={C.tomato} innerStyle={{ minHeight: 44 }}>
                  <T v="title" color={textOn(C.tomato, true)}>Try a new round</T>
                </InkButton>
              )}
            </View>
          </InkCard>
        </Reveal>
      )}

      {session.phase === 'cleared' && (
        <Reveal>
          <InkCard bg={C.mint}>
            <View style={{ padding: 14, flexDirection: 'row', gap: 12, alignItems: 'center' }} accessibilityLiveRegion="polite">
              <Bit size={64} mood="wow" />
              <View style={{ flex: 1 }}>
                <T v="title">{CLEARED}</T>
              </View>
            </View>
          </InkCard>
        </Reveal>
      )}
    </View>
  );
}

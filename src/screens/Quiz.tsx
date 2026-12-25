import React, { useEffect, useRef, useState } from 'react';
import { Animated, View } from 'react-native';
import { Bit } from '../components/Bit';
import { Icon, Stars } from '../components/Icon';
import { InkButton, InkCard, T } from '../components/Ink';
import { Reveal } from '../components/Reveal';
import { Lesson } from '../lessons';
import { MAX_FAILS, useProgress } from '../progress';
import { C, NATIVE_DRIVER } from '../theme';
import { textOn } from '../contrast';

export function Quiz({ lesson, onBack, onReplay }: { lesson: Lesson; onBack: () => void; onReplay: () => void }) {
  const { progress, recordQuiz, starsFor } = useProgress();
  const lp = progress.stops[lesson.id];
  const roundCount = lesson.rounds.length;
  const [round, setRound] = useState(() => (lp?.nextRound ?? 0) % roundCount);
  const [attempt, setAttempt] = useState(0);
  const [qi, setQi] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [score, setScore] = useState(0);
  const [done, setDone] = useState<{ gain: number; fails: number } | null>(null);
  const shake = useRef(new Animated.Value(0)).current;
  const quiz = lesson.rounds[round];
  const q = quiz[qi];
  const locked = (lp?.fails ?? 0) >= MAX_FAILS;

  const choose = (i: number) => {
    if (picked !== null) return;
    setPicked(i);
    if (i === q.answer) setScore((s) => s + 1);
    else
      Animated.sequence(
        [10, -10, 7, -7, 0].map((v) => Animated.timing(shake, { toValue: v, duration: 60, useNativeDriver: NATIVE_DRIVER })),
      ).start();
  };

  const next = () => {
    if (qi + 1 < quiz.length) {
      setQi(qi + 1);
      setPicked(null);
    } else {
      setDone(recordQuiz(lesson.id, round, score, quiz.length, roundCount));
    }
  };

  // every retry serves the next round, so the answers just revealed are never asked again straight away
  const restart = () => {
    setRound((r) => (r + 1) % roundCount);
    setQi(0);
    setPicked(null);
    setScore(0);
    setDone(null);
    setAttempt((a) => a + 1);
  };

  if (locked && !done) return <Refresher lesson={lesson} onBack={onBack} onReplay={onReplay} />;

  if (done) {
    if (done.fails >= MAX_FAILS) return <Refresher lesson={lesson} onBack={onBack} onReplay={onReplay} />;
    const total = quiz.length;
    const perfect = score === total;
    return (
      <Reveal>
        <InkCard>
          <View style={{ padding: 24, alignItems: 'center', gap: 10 }}>
            <Bit size={110} mood={perfect ? 'wow' : score > 0 ? 'happy' : 'sad'} />
            <T v="display" style={{ textAlign: 'center' }}>
              {perfect ? 'Perfect run!' : score > 0 ? 'Nice work!' : 'Almost there'}
            </T>
            <T v="body" style={{ textAlign: 'center' }}>
              You got {score} of {total} right{done.gain ? ` and earned ${done.gain} XP` : ''}.
            </T>
            {!perfect && (
              <T v="small" color={C.shade} style={{ textAlign: 'center' }}>
                That was try {done.fails} of {MAX_FAILS}. The next round has new questions.
              </T>
            )}
            <View style={{ flexDirection: 'row', gap: 4 }}>
              <Stars count={starsFor(lesson.id, total)} size={34} />
            </View>
            <View style={{ flexDirection: 'row', gap: 10, marginTop: 10, flexWrap: 'wrap', justifyContent: 'center' }}>
              <InkButton onPress={restart} label={perfect ? 'Play another round' : 'Try a fresh round'}>
                <T v="bodyBold">{perfect ? 'Play another round' : 'Try a fresh round'}</T>
              </InkButton>
              <InkButton onPress={onReplay} label="Replay scene">
                <T v="bodyBold">Replay scene</T>
              </InkButton>
              <InkButton onPress={onBack} bg={C.tomato} label="Back to map">
                <T v="title" color={textOn(C.tomato, true)}>
                  Back to map
                </T>
              </InkButton>
            </View>
          </View>
        </InkCard>
      </Reveal>
    );
  }

  const correct = picked === q.answer;
  return (
    <Reveal key={`${attempt}-${qi}`}>
      <InkCard>
        <View style={{ padding: 18, gap: 14 }}>
          <View style={{ flexDirection: 'row', gap: 6 }}>
            {quiz.map((_, i) => (
              <View key={i} style={{ flex: 1, height: 10, borderRadius: 5, borderWidth: 2, borderColor: C.ink, backgroundColor: i < qi ? C.pool : i === qi ? C.sun : C.paper }} />
            ))}
          </View>
          <T v="small" color={C.shade}>
            Round {round + 1} of {roundCount} · Question {qi + 1} of {quiz.length}
          </T>
          <T v="title" style={{ fontSize: 22, lineHeight: 28 }}>
            {q.q}
          </T>
          <Animated.View style={{ gap: 4, transform: [{ translateX: shake }] }}>
            {q.options.map((o, i) => {
              const isAnswer = picked !== null && i === q.answer;
              const isWrongPick = picked === i && !correct;
              const bg = isAnswer ? C.pool : isWrongPick ? C.blush : C.paper;
              return (
                <InkButton key={o} onPress={() => choose(i)} bg={bg} label={o} innerStyle={{ justifyContent: 'flex-start', paddingVertical: 12 }} disabled={picked !== null && !isAnswer && !isWrongPick}>
                  <View style={{ width: 28, height: 28, borderRadius: 14, borderWidth: 2.5, borderColor: C.ink, alignItems: 'center', justifyContent: 'center', backgroundColor: C.paper }}>
                    {isAnswer ? <Icon name="check" size={16} /> : isWrongPick ? <Icon name="cross" size={14} /> : <T v="small">{String.fromCharCode(65 + i)}</T>}
                  </View>
                  <T v="bodyBold" color={isAnswer ? C.paper : C.ink} style={{ flexShrink: 1 }}>
                    {o}
                  </T>
                </InkButton>
              );
            })}
          </Animated.View>
          {picked !== null && (
            <Reveal>
              <View style={{ flexDirection: 'row', gap: 10, alignItems: 'center' }}>
                <Bit size={56} mood={correct ? 'wow' : 'think'} />
                <View style={{ flex: 1 }}>
                  <T v="bodyBold">{correct ? 'Correct!' : 'Not quite.'}</T>
                  <T v="body">{q.why}</T>
                </View>
              </View>
              <InkButton onPress={next} bg={C.tomato} style={{ alignSelf: 'flex-end', marginTop: 10 }} label="Next">
                <T v="title" color={textOn(C.tomato, true)}>
                  {qi + 1 < quiz.length ? 'Next question' : 'See results'}
                </T>
              </InkButton>
            </Reveal>
          )}
        </View>
      </InkCard>
    </Reveal>
  );
}

/** Shown after MAX_FAILS failed rounds in a row: keeps the record and points the player back to the lesson. */
function Refresher({ lesson, onBack, onReplay }: { lesson: Lesson; onBack: () => void; onReplay: () => void }) {
  const { progress } = useProgress();
  const tries = (progress.stops[lesson.id]?.log ?? []).slice(-MAX_FAILS);
  return (
    <Reveal>
      <InkCard>
        <View style={{ padding: 24, alignItems: 'center', gap: 10 }}>
          <Bit size={110} mood="think" />
          <T v="display" style={{ textAlign: 'center' }}>
            Time for a refresher
          </T>
          <T v="body" style={{ textAlign: 'center' }}>
            You have tried this challenge {MAX_FAILS} times. Watch the {lesson.place} scene again, and when you reach the end, fresh questions will be waiting.
          </T>
          <View style={{ alignSelf: 'stretch', gap: 6, marginVertical: 6 }}>
            {tries.map((t, i) => (
              <View key={t.at} style={{ flexDirection: 'row', alignItems: 'center', gap: 10, borderWidth: 2.5, borderColor: C.ink, borderRadius: 12, paddingHorizontal: 12, paddingVertical: 8, backgroundColor: C.mint }}>
                <T v="bodyBold" style={{ flex: 1 }}>
                  Try {i + 1}
                </T>
                <T v="body">
                  {t.score} of {t.total} right
                </T>
              </View>
            ))}
          </View>
          <View style={{ flexDirection: 'row', gap: 10, marginTop: 6, flexWrap: 'wrap', justifyContent: 'center' }}>
            <InkButton onPress={onReplay} bg={C.tomato} label="Replay the lesson">
              <T v="title" color={textOn(C.tomato, true)}>
                Replay the lesson
              </T>
            </InkButton>
            <InkButton onPress={onBack} label="Back to map">
              <T v="bodyBold">Back to map</T>
            </InkButton>
          </View>
        </View>
      </InkCard>
    </Reveal>
  );
}

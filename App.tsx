import { AtkinsonHyperlegible_400Regular, AtkinsonHyperlegible_700Bold } from '@expo-google-fonts/atkinson-hyperlegible';
import { BagelFatOne_400Regular } from '@expo-google-fonts/bagel-fat-one';
import { useFonts } from 'expo-font';
import { StatusBar } from 'expo-status-bar';
import React, { useEffect, useState } from 'react';
import { View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { Backdrop } from './src/components/Backdrop';
import { LESSONS } from './src/lessons';
import { ProgressProvider } from './src/progress';
import { HoodScreen } from './src/screens/HoodScreen';
import { LessonScreen } from './src/screens/LessonScreen';
import { TownScreen } from './src/screens/TownScreen';
import type { HoodId } from './src/catalog';
import { C } from './src/theme';

type Nav = { screen: 'town' } | { screen: 'hood'; hood: HoodId } | { screen: 'lesson'; id: string; from: HoodId | 'town' };

export default function App() {
  const [fontsLoaded] = useFonts({ BagelFatOne_400Regular, AtkinsonHyperlegible_400Regular, AtkinsonHyperlegible_700Bold });
  const [nav, setNav] = useState<Nav>({ screen: 'town' });
  const lesson = nav.screen === 'lesson' ? LESSONS.find((l) => l.id === nav.id) : undefined;
  useEffect(() => {
    if (nav.screen === 'lesson' && !lesson) setNav({ screen: 'town' });
  }, [nav, lesson]);
  const back = nav.screen === 'lesson' ? (nav.from === 'town' ? { screen: 'town' } : { screen: 'hood', hood: nav.from }) : { screen: 'town' };

  return (
    <SafeAreaProvider>
      <ProgressProvider>
        <View style={{ flex: 1, backgroundColor: C.marigold }}>
          <Backdrop />
          <StatusBar style="dark" />
          <SafeAreaView style={{ flex: 1 }} edges={['top', 'left', 'right']}>
            {fontsLoaded &&
              (lesson ? (
                <LessonScreen key={lesson.id} lesson={lesson} onBack={() => setNav(back as Nav)} />
              ) : nav.screen === 'hood' ? (
                <HoodScreen
                  key={nav.hood}
                  hood={nav.hood}
                  onOpenStop={(id) => setNav({ screen: 'lesson', id, from: nav.hood })}
                  onBack={() => setNav({ screen: 'town' })}
                />
              ) : (
                <TownScreen onOpenHood={(hood) => setNav({ screen: 'hood', hood })} onOpenStop={(id) => setNav({ screen: 'lesson', id, from: 'town' })} />
              ))}
          </SafeAreaView>
        </View>
      </ProgressProvider>
    </SafeAreaProvider>
  );
}

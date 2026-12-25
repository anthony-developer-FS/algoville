import { AtkinsonHyperlegible_400Regular, AtkinsonHyperlegible_700Bold } from '@expo-google-fonts/atkinson-hyperlegible';
import { BagelFatOne_400Regular } from '@expo-google-fonts/bagel-fat-one';
import { VictorMono_400Regular_Italic } from '@expo-google-fonts/victor-mono/400Regular_Italic';
import { VictorMono_500Medium } from '@expo-google-fonts/victor-mono/500Medium';
import { useFonts } from 'expo-font';
import { StatusBar } from 'expo-status-bar';
import React, { useState } from 'react';
import { View } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { Backdrop } from './src/components/Backdrop';
import { LESSONS } from './src/lessons';
import { ProgressProvider } from './src/progress';
import { HomeScreen } from './src/screens/HomeScreen';
import { LessonScreen } from './src/screens/LessonScreen';
import { C } from './src/theme';

export default function App() {
  const [fontsLoaded] = useFonts({
    BagelFatOne_400Regular,
    AtkinsonHyperlegible_400Regular,
    AtkinsonHyperlegible_700Bold,
    VictorMono_500Medium,
    VictorMono_400Regular_Italic,
  });
  const [lessonId, setLessonId] = useState<string | null>(null);
  const lesson = LESSONS.find((l) => l.id === lessonId);

  return (
    <SafeAreaProvider>
      <ProgressProvider>
        <View style={{ flex: 1, backgroundColor: C.marigold }}>
          <Backdrop />
          <StatusBar style="dark" />
          <SafeAreaView style={{ flex: 1 }} edges={['top', 'left', 'right']}>
            {fontsLoaded &&
              (lesson ? <LessonScreen key={lesson.id} lesson={lesson} onBack={() => setLessonId(null)} /> : <HomeScreen onOpen={setLessonId} />)}
          </SafeAreaView>
        </View>
      </ProgressProvider>
    </SafeAreaProvider>
  );
}

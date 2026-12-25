import { Platform } from 'react-native';

/** Algoville palette: a sunny cartoon town printed with plum ink. */
export const C = {
  marigold: '#FFC233', // the sky over town; dominant background
  marigoldDeep: '#F0A20F',
  sun: '#FFDB70',
  ink: '#2A1B3D', // every outline and all text
  tomato: '#F2542D', // primary action, "look here"
  pool: '#13A89E', // success, found, sorted
  sky: '#A6E1F5', // scene stages
  mint: '#C9F0DC',
  blush: '#FFB8C6',
  paper: '#FFFFFF',
  dim: '#CFC6DA',
  shade: '#6B5B80',
};

export const F = {
  display: 'BagelFatOne_400Regular',
  body: 'AtkinsonHyperlegible_400Regular',
  bold: 'AtkinsonHyperlegible_700Bold',
  mono: 'VictorMono_500Medium', // code, same face as the Show the code panel
};

/** Modular type scale (approx. 1.25 ratio). */
export const S = { xs: 12, sm: 14, md: 16, lg: 20, xl: 26, xxl: 34, hero: 52 };

export const INK_W = 3; // outline thickness
export const DROP = 5; // hard shadow offset

export const NATIVE_DRIVER = Platform.OS !== 'web';

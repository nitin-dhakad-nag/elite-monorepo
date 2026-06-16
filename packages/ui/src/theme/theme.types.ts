import type { TextStyle } from 'react-native';

export type Theme = {
  colors: {
    primary: string;
    secondary: string;
    background: string;
    surface: string;
    text: string;
    textMuted: string;
    border: string;
    error: string;
    success: string;
  };
  spacing: { xs: number; s: number; m: number; l: number; xl: number; xxl: number };
  borderRadii: { s: number; m: number; l: number; full: number };
  textVariants: {
    display: TextStyle;
    header: TextStyle;
    subheader: TextStyle;
    body: TextStyle;
    caption: TextStyle;
    button: TextStyle;
  };
};


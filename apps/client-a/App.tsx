import { StatusBar } from 'expo-status-bar';
import React from 'react';

import { createTheme, ThemeProvider } from '@app/ui';
import { CoreApp } from '@app/core';

import { config, theme as brandTheme } from './brand.config';

const theme = createTheme(brandTheme);

export default function App() {
  return (
    <ThemeProvider theme={theme}>
      <CoreApp config={config} />
      <StatusBar style="auto" />
    </ThemeProvider>
  );
}

import type React from 'react';

export type TabExtension = {
  name: string;
  icon?: string;
  component: React.ComponentType;
  position?: 'start' | 'end';
};

export type AppExtensions = {
  extraTabs?: TabExtension[];
  homeWidgets?: React.ComponentType[];
};


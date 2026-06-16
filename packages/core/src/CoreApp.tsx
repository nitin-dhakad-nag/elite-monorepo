import React from 'react';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Box, Text } from '@app/ui';

import type { BrandConfig } from './types/brand';
import type { AppExtensions } from './types/extensions';

export function CoreApp({
  config,
  extensions,
}: {
  config: BrandConfig;
  extensions?: AppExtensions;
}) {
  return (
    <SafeAreaView style={{ flex: 1 }}>
      <Box flex={1} backgroundColor="background" padding="l">
        <Text variant="header" color="text">
          {config.appName}
        </Text>
        <Text marginTop="m" variant="body" color="textMuted">
          API: {config.apiBaseUrl}
        </Text>

        {extensions?.extraTabs?.length ? (
          <Text marginTop="l" variant="caption" color="textMuted">
            Extensions: {extensions.extraTabs.map((t) => t.name).join(', ')}
          </Text>
        ) : null}
      </Box>
    </SafeAreaView>
  );
}


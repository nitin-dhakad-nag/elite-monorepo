// Expo config eval can safely require JS modules.
// eslint-disable-next-line @typescript-eslint/no-var-requires
const { config, theme } = require('./brand.expo');

const expoConfig = {
  name: config.appName,
  slug: 'client-a',
  scheme: 'clienta',
  version: '1.0.0',
  orientation: 'portrait',
  icon: './assets/icon.png',
  userInterfaceStyle: 'light',
  splash: {
    image: './assets/splash.png',
    resizeMode: 'contain',
    backgroundColor: theme.colors.background
  },
  ios: {
    supportsTablet: true,
    bundleIdentifier: 'com.yourco.clienta'
  },
  android: {
    package: 'com.yourco.clienta',
    adaptiveIcon: {
      foregroundImage: './assets/android-icon-foreground.png',
      backgroundColor: theme.colors.background
    }
  },
  web: {
    favicon: './assets/favicon.png'
  },
  extra: {
    eas: {
      projectId: 'REPLACE_WITH_EAS_PROJECT_ID'
    }
  }
};

export default expoConfig;


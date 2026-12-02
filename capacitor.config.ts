import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.lovable.metafitnutri',
  appName: 'METAFIT NUTRI',
  webDir: 'dist',
  plugins: {
    SplashScreen: {
      launchShowDuration: 2000,
      launchAutoHide: true,
      launchFadeOutDuration: 500,
      backgroundColor: '#FCF8F3',
      androidSplashResourceName: 'splash',
      androidScaleType: 'CENTER_CROP',
      showSpinner: false,
      splashFullScreen: true,
      splashImmersive: true,
    },
    StatusBar: {
      style: 'LIGHT',
      backgroundColor: '#F97316',
    },
    Camera: {
      presentationStyle: 'fullscreen',
    },
    Permissions: {
      permissions: ['camera', 'photos'],
    },
  },
  android: {
    allowMixedContent: false,
    backgroundColor: '#FCF8F3',
  },
  ios: {
    backgroundColor: '#FCF8F3',
    contentInset: 'automatic',
    preferredContentMode: 'mobile',
  },
};

export default config;

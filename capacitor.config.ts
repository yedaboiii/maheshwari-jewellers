import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'in.kaverijewels.store',
  appName: 'KAVERI Jewels',
  webDir: 'dist',
  server: {
    androidScheme: 'https',
    cleartext: true,
    allowNavigation: ['kaverijewels.in', '*.kaverijewels.in', 'wa.me', 'api.whatsapp.com'],
  },
  android: {
    backgroundColor: '#3B0A14',
    allowMixedContent: true,
    captureInput: true,
  },
  plugins: {
    SplashScreen: {
      launchShowDuration: 2000,
      launchAutoHide: true,
      backgroundColor: '#3B0A14',
      androidSplashResourceName: 'splash',
      androidScaleType: 'CENTER_CROP',
      showSpinner: true,
      spinnerColor: '#C89D54',
    },
    StatusBar: {
      style: 'DARK',
      backgroundColor: '#3B0A14',
      overlaysWebView: false,
    },
  },
};

export default config;

import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.nimra.fitcheck',
  appName: 'FitCheck',
  webDir: 'dist',
  android: {
    path: '../android',
  },
};

export default config;

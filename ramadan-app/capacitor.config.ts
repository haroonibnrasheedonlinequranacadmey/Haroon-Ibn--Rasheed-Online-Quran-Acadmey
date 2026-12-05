import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.haroonibnrasheed.ramadancompanion',
  appName: 'Ramadan Companion',
  webDir: '.',
  bundledWebRuntime: false,
  plugins: {
    LocalNotifications: {
      smallIcon: 'ic_stat_icon_config_sample',
      iconColor: '#102b46',
      sound: 'adhan.wav'
    }
  }
};

export default config;

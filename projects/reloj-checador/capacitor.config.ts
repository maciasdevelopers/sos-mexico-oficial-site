import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.sosmexico.relojchecador',
  appName: 'Reloj Checador SOS',
  webDir: '../../dist/reloj-checador/browser',
  server: {
    androidScheme: 'https'
  }
};

export default config;

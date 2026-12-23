import { Injectable } from '@angular/core';
import { Capacitor } from '@capacitor/core';
import { Device } from '@capacitor/device';

const WEB_API_URL = 'https://testsistemas.sos-mexico.com.mx/api/';
const PRODUCTION_API_URL = 'https://backend.sos-mexico.com.mx/api/';

export function relojApiUrlForDevice(_isVirtual: boolean): string {
  return PRODUCTION_API_URL;
}

@Injectable({ providedIn: 'root' })
export class RelojApiConfigService {
  private resolvedApiUrl: string | null = null;

  async initialize(): Promise<void> {
    if (Capacitor.isNativePlatform()) {
      const { isVirtual } = await Device.getInfo();
      this.resolvedApiUrl = relojApiUrlForDevice(isVirtual);
      return;
    }

    this.resolvedApiUrl = ['localhost', '127.0.0.1'].includes(location.hostname)
      ? '/api/'
      : WEB_API_URL;
  }

  get apiUrl(): string {
    if (!this.resolvedApiUrl) {
      throw new Error('La configuración de la API del reloj no se ha inicializado.');
    }
    return this.resolvedApiUrl;
  }
}

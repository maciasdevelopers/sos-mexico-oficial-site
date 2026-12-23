import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Capacitor, PluginListenerHandle } from '@capacitor/core';
import { PushNotifications } from '@capacitor/push-notifications';
import { firstValueFrom } from 'rxjs';
import { RelojApiConfigService } from './reloj-api-config.service';

interface RegistrarTokenResponse {
  status: string;
}

@Injectable({ providedIn: 'root' })
export class RelojPushService {
  private readonly apiUrl: string;
  private registroEnCurso: Promise<void> | null = null;

  constructor(
    private readonly http: HttpClient,
    apiConfig: RelojApiConfigService
  ) {
    this.apiUrl = apiConfig.apiUrl;
  }

  registrarToken(): Promise<void> {
    if (!Capacitor.isNativePlatform()) {
      return Promise.resolve();
    }

    if (!this.registroEnCurso) {
      this.registroEnCurso = this.registrarYGuardarToken()
        .finally(() => {
          this.registroEnCurso = null;
        });
    }

    return this.registroEnCurso;
  }

  private async registrarYGuardarToken(): Promise<void> {
    let permiso = await PushNotifications.checkPermissions();
    if (permiso.receive !== 'granted') {
      permiso = await PushNotifications.requestPermissions();
    }
    if (permiso.receive !== 'granted') {
      return;
    }

    const token = await this.obtenerToken();
    const respuesta = await firstValueFrom(this.http.post<RegistrarTokenResponse>(
      `${this.apiUrl}vhum_reloj_checador_trabajador/notificaciones/token`,
      { token_dispositivo_firebase: token }
    ));

    if (respuesta.status !== 'success') {
      throw new Error('El servidor no confirmó el registro del token push.');
    }
  }

  private async obtenerToken(): Promise<string> {
    let resolverToken!: (token: string) => void;
    let rechazarToken!: (error: Error) => void;
    const tokenRecibido = new Promise<string>((resolve, reject) => {
      resolverToken = resolve;
      rechazarToken = reject;
    });

    let listenerRegistro: PluginListenerHandle | undefined;
    let listenerError: PluginListenerHandle | undefined;
    let temporizador: ReturnType<typeof setTimeout> | null = null;

    try {
      listenerRegistro = await PushNotifications.addListener('registration', event => {
        resolverToken(event.value);
      });
      listenerError = await PushNotifications.addListener('registrationError', () => {
        rechazarToken(new Error('Android no pudo obtener el token de Firebase.'));
      });

      await PushNotifications.register();
      const limiteTiempo = new Promise<string>((_, reject) => {
        temporizador = setTimeout(
          () => reject(new Error('Android no respondió con un token de Firebase.')),
          15000
        );
      });

      return await Promise.race([tokenRecibido, limiteTiempo]);
    } finally {
      if (temporizador !== null) {
        clearTimeout(temporizador);
      }
      await Promise.all([
        listenerRegistro?.remove(),
        listenerError?.remove(),
      ]);
    }
  }
}

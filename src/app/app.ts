import { isPlatformBrowser } from '@angular/common';
import { Component, Inject, OnInit, PLATFORM_ID } from '@angular/core';
import { filter, interval, Subject, Subscription, takeUntil } from 'rxjs';
import { ServLandCSSService } from './servicios/shared/ui/serv-land-css.service';
import { ServLandJSService } from './servicios/shared/ui/serv-land-js.service';
import { SentinelArkManager } from './servicios/shared/security/sentinel-ark-manager';
import { NavigationEnd, Router } from '@angular/router';
import { TranslateService } from '@ngx-translate/core';
import { AngularFireMessaging } from '@angular/fire/compat/messaging';
import { NotificacionesService } from './servicios/shared/communications/notificaciones.service';
import { MessageService } from 'primeng/api';
import { SessionContextService } from './servicios/shared/security/session-context';
import { Capacitor, type PluginListenerHandle } from '@capacitor/core';
import { PushNotifications, type Token } from '@capacitor/push-notifications';

@Component({
  selector: 'app-root',
  templateUrl: './app.html',
  standalone: false,
  styleUrl: './app.css'
})
export class App implements OnInit {
  options = {};
  public identif: any;
  public user_code_token: any;
  private limite_inactividad = 180;
  private routerEventsSub!: Subscription;
  private destroy$ = new Subject<void>();
  private pushListenerHandles: PluginListenerHandle[] = [];

  constructor(
    private cssService:ServLandCSSService,
    private chargeJs:ServLandJSService,
    private sentinela:SentinelArkManager,
    private router:Router,
    private translate:TranslateService,
    private afMessaging: AngularFireMessaging,
    private notifServ:NotificacionesService,
    private primeAlerts: MessageService,
    private sessionContext: SessionContextService,
    @Inject(PLATFORM_ID) private platformId: Object
  ){
    this.translate.setDefaultLang('en');
    this.translate.use(this.sessionContext.lenguaje);
    this.chargeJs.cargaArchJs(["zxcvbn"]);
    this.cssService.cargaArchCss(["fuentes"]);
    this.loadUser();
  }

  ngOnInit(): void {
    this.sessionContext.lenguaje$.pipe(takeUntil(this.destroy$)).subscribe(lang => {
      if (lang) {
        this.translate.use(lang);
      }
    });

    if (this.esActivacionRelojDirecta) {
      return;
    }

    void this.requestPermissionNotificaciones();
    this.getRamdonNotificaciones();

    if (this.validarSesion()) {
      this.configurarSesionActiva();
    } else {
      this.limpiarYSalir();
    }

    this.inicializarRuteo();
  }

  get esActivacionRelojDirecta(): boolean {
    return isPlatformBrowser(this.platformId)
      && window.location.pathname.replace(/\/$/, '') === '/activar_reloj_checador';
  }

  private validarSesion(): boolean {
    const userCode = localStorage.getItem('user_code');
    const lastActividad = parseInt(localStorage.getItem("last_actividad") || '0', 10);
    if (!userCode || isNaN(lastActividad)) return false;

    const currentTimestamp = Math.floor(Date.now() / 1000);
    return (lastActividad + this.limite_inactividad) >= currentTimestamp;
  }

  private configurarSesionActiva():void{
    const token_usent = localStorage.getItem('user_code');
    this.user_code_token = token_usent;
    sessionStorage.setItem('inside_session_code', token_usent ?? '');
    const moriahKey = localStorage.getItem('moriah_key');
    if (moriahKey) {
      sessionStorage.setItem('moriah_key', moriahKey);
    }
    this.sentinela.tiempo_inactivo_contador();

    if (sessionStorage.length > 0) {
      this.notificaComprasPriodicasDia();
      interval(300000)
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => {
        this.notificaComprasPriodicasDia();
      });

      // 💓 Heartbeat automático cada 10 minutos (600,000 ms) para mantener la sesión viva si el usuario está activo
      interval(600000)
      .pipe(takeUntil(this.destroy$))
      .subscribe(() => {
        const lastActividad = parseInt(localStorage.getItem("last_actividad") || '0', 10);
        const currentTimestamp = Math.floor(Date.now() / 1000);
        // Si el usuario se ha movido o interactuado en los últimos 10 minutos, lanzamos el heartbeat
        if ((lastActividad + 600) >= currentTimestamp) {
          //console.log('💓 Enviando heartbeat automático de sesión contable para recargar tokens...');
          this.sessionContext.recargarSesionHeartbeat().subscribe({
            next: () => console.log('💓 Heartbeat de sesión completado de forma transparente.'),
            error: (err) => console.error('Error en heartbeat de sesión:', err)
          });
        }
      });
    }
  }

  async requestPermissionNotificaciones() {
    if (!isPlatformBrowser(this.platformId)) {
      return;
    }

    if (Capacitor.isNativePlatform()) {
      await this.registerNativePushNotifications();
      return;
    }

    if (!('Notification' in window)) {
      console.warn('Este navegador no admite notificaciones push.');
      return;
    }

    try {
      if (Notification.permission === 'denied') {
        console.warn('El usuario bloqueó las notificaciones.');
        return;
      }

      this.afMessaging.requestToken.pipe(takeUntil(this.destroy$)).subscribe({
        next: (token) => {
          if (token) {
            this.notifServ.registraToken(token);
          } else {
            console.warn('No se pudo generar el token.');
          }
        },
        error: (error) => {
          console.error('Error al solicitar permiso/token:', error);
        }
      });
    } catch (error) {
      console.error('Error al inicializar las notificaciones web:', error);
    }
  }

  private async registerNativePushNotifications(): Promise<void> {
    try {
      this.pushListenerHandles.push(
        await PushNotifications.addListener('registration', (token: Token) => {
          this.notifServ.registraToken(token.value);
        }),
        await PushNotifications.addListener('registrationError', (error) => {
          console.error('Error al registrar notificaciones push:', error.error);
        }),
        await PushNotifications.addListener('pushNotificationReceived', (notification) => {
          this.mostrarNotificacion(notification.title, notification.body);
        })
      );

      let permission = await PushNotifications.checkPermissions();
      if (permission.receive === 'prompt') {
        permission = await PushNotifications.requestPermissions();
      }

      if (permission.receive !== 'granted') {
        console.warn('El usuario no concedió permiso para recibir notificaciones.');
        return;
      }

      await PushNotifications.register();
    } catch (error) {
      console.error('Error al inicializar las notificaciones push nativas:', error);
    }
  }

  getRamdonNotificaciones(){
    if (!isPlatformBrowser(this.platformId) || Capacitor.isNativePlatform()) {
      return;
    }

    this.afMessaging.messages.pipe(takeUntil(this.destroy$)).subscribe((message: any) => {
      const notification = message.notification;
      if (notification) {
        this.mostrarNotificacion(notification.title, notification.body);
      } else {
        console.warn('Mensaje sin campo "notification":', message);
      }
    });
  }

  private mostrarNotificacion(title?: string, body?: string): void {
    this.primeAlerts.add({
      severity: 'info',
      summary: title || 'SOS-México informa:',
      detail: body || 'Sin mensaje disponible.',
      sticky: true,
      key: 'toastNotificacionesUser'
    });
  }

  notificaComprasPriodicasDia(){
    this.notifServ.getNotificacionesSinLeerUser().subscribe(
      (data) => {
        let notif_pendientes = data.length;
        if (notif_pendientes == 1) {
          for (let i = 0; i < notif_pendientes; i++) {
            const element = data[i];
            //console.log(element);
            this.primeAlerts.add({ severity: 'info', summary: 'SOS-México informa: ', detail:element,sticky: true,key:'toastNotificacionesUser'})
          }
        } else if (notif_pendientes > 1) {
          this.primeAlerts.add({ severity: 'warn', summary: 'SOS-México informa: ', detail:`${notif_pendientes} notificaciones pendientes`,key:'toastNotificacionesUser'})
        }
      }
    );
  }

  private inicializarRuteo(): void {
    this.routerEventsSub = this.router.events.pipe(
      filter(event => event instanceof NavigationEnd)
    ).subscribe((event: NavigationEnd) => {
      if (event.urlAfterRedirects === '/') {
        this.router.navigate(['/plataformas/home']);
      }
    });
  }

  loadUser(){
    this.identif = this.sentinela.getIdentifUsuario();
    this.user_code_token = this.sentinela.getTokenStorage();
  }

  limpiarYSalir(){
    this.sentinela.detener_actividad_vigilancia();
    var enrutador = this.router;
    localStorage.clear();
    sessionStorage.clear();
    this.translate.use('es');
    const esActivacionPublica = isPlatformBrowser(this.platformId)
      && (this.esActivacionRelojDirecta || window.location.hash.split('?')[0] === 'activar');
    if (!esActivacionPublica) {
      enrutador.navigate(['./']);
    }
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
    if (this.routerEventsSub) this.routerEventsSub.unsubscribe();
    this.pushListenerHandles.forEach(handle => void handle.remove());
  }
}
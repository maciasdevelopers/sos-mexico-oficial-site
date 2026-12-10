import { Component, Inject, OnInit, PLATFORM_ID } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { filter, interval, Subject, Subscription, takeUntil } from 'rxjs';
import { ConfigCSSService } from './soporte_services/config-cssservice';
import { ConfigJSService } from './soporte_services/config-jsservice';

import { SecurityArkManager } from './soporte_services/sesiones/security-ark-manager';
import { NavigationEnd, Router } from '@angular/router';
import { AngularFireMessaging } from '@angular/fire/compat/messaging';
import { NotificationsService } from './soporte_services/notifications-service';
import { MessageService } from 'primeng/api';
import { SupportSesionService } from './soporte_services/sesiones/support-sesion-service';
//import { getMessaging, getToken } from 'firebase/messaging';
import { environment } from '../environments/environment';

@Component({
  selector: 'app-root',
  templateUrl: './app.html',
  standalone: false,
  styleUrl: './app.css'
})
export class App implements OnInit {
  //protected readonly title = signal('soporte_sos');
  options = {};
  public identif: any;
  public user_code_token: any;
  private limite_inactividad = 180;
  private routerEventsSub!: Subscription;
  private destroy$ = new Subject<void>();

  constructor(
    private cssService:ConfigCSSService,
    private jsService:ConfigJSService,
    private sentinela:SecurityArkManager,
    private router:Router,
    private translate:TranslateService,
    private afMessaging: AngularFireMessaging,
    private notifServ:NotificationsService,
    private primeAlerts: MessageService,
    private sessionContext: SupportSesionService,
    @Inject(PLATFORM_ID) private platformId: Object
  ){
    this.translate.setDefaultLang('en');
    this.translate.use(this.sessionContext.lenguaje);
    this.jsService.cargaJSDocs(["zxcvbn"]);
    this.cssService.cargaCSSDocs(["fuentes"]);
  }

  ngOnInit(): void {
    this.sessionContext.lenguaje$.pipe(takeUntil(this.destroy$)).subscribe(lang => {
      if (lang) {
        this.translate.use(lang);
      }
    });
    this.requestPermissionNotificaciones();
    this.getRamdonNotificaciones();

    if (this.validarSesion()) {
      this.configurarSesionActiva();
    } else {
      this.limpiarYSalir();
    }

    this.inicializarRuteo();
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
    this.sentinela.time_activity_count();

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
            next: () => //console.log('💓 Heartbeat de sesión completado de forma transparente.'),
            error: (err) => console.error('Error en heartbeat de sesión:', err)
          });
        }
      });
    }
  }

  async requestPermissionNotificaciones() {
    try {
      // 1. Verificar el estado actual del permiso antes de intentar nada
      if (Notification.permission === 'denied') {
        console.warn('El usuario bloqueó las notificaciones.');
        return;
      }
    
      // Usamos el servicio afMessaging que ya está inyectado y vinculado a tu config
      this.afMessaging.requestToken.subscribe({
        next: (token) => {
          if (token) {
            //console.log('Token generado exitosamente:', token);
            this.notifServ.registraToken(token);
          } else {
            console.warn('No se pudo generar el token.');
          }
        },
        error: (error) => {
          console.error('Error al solicitar permiso/token:', error);
          // Aquí puedes manejar el error de 'messaging/permission-blocked'
        }
      });
  
    } catch (error:any) {
      if (error.code === 'messaging/permission-blocked') {
        console.error('Permiso bloqueado por configuración del navegador.');
        // Avisar al usuario que su sistema contable no puede enviar alertas.
      } else {
        console.error('Error inesperado:', error);
      }
    }
  }

  getRamdonNotificaciones(){
    this.afMessaging.messages.subscribe((message: any) => {
      //console.log('Message received:', message.notification);
    
      const notification = message.notification;
      if (notification) {
        const notif_title = notification.title || 'SOS-México informa:';
        const notif_body = notification.body || 'Sin mensaje disponible.';
        //console.log(notif_body);
        // Mostrar notificación con PrimeNG
        this.primeAlerts.add({ severity: 'info', summary: notif_title, detail:notif_body,sticky: true,key:'toastNotificacionesUser'});
      } else {
        console.warn('Mensaje sin campo "notification":', message);
      }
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
        this.router.navigate(['/home_admin_support']);
      }
    });
  }

  loadUser(){
    this.identif = this.sentinela.getIdentifUsuario();
    this.user_code_token = this.sentinela.getTokenStorage();
  }

  limpiarYSalir(){
    this.sentinela.parar_actividad_vigilancia();
    var enrutador = this.router;
    localStorage.clear();
    sessionStorage.clear();
    this.translate.use('es');
    enrutador.navigate(['./']);
  }

  ngOnDestroy(): void {
    this.destroy$.next();
    this.destroy$.complete();
    if (this.routerEventsSub) this.routerEventsSub.unsubscribe();
  }
}

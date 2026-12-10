import { ChangeDetectorRef, Component, EventEmitter, OnInit, Output } from '@angular/core';

@Component({
  selector: 'soporte_admin_bienvenida',
  standalone: false,
  templateUrl: './bienvenido-component.html',
  styleUrl: './bienvenido-component.css'
})
export class BienvenidoComponent implements OnInit{
  @Output() completado = new EventEmitter<void>();

  nombreUsuario: string = 'Usuario';
  entornoActual: string = 'testing';
  progreso: number = 0;
  estaSaliendo: boolean = false; // Controla la animación de difuminado (fade-out)

  constructor(private cd: ChangeDetectorRef) {}

  ngOnInit(): void {
    const userDataRaw = localStorage.getItem('user_info') || sessionStorage.getItem('user_data');
    if (userDataRaw) {
      try {
        const userData = JSON.parse(userDataRaw);
        this.nombreUsuario = userData.name || userData.username || 'Usuario';
      } catch (e) {
        console.error('Error al leer datos de usuario', e);
      }
    }

    // 2. Leer el entorno seleccionado
    this.entornoActual = localStorage.getItem('app_env') || 'production';

    // 3. Iniciar el llenado de la barra de progreso
    this.iniciarProgreso();
  }

  iniciarProgreso():void{
    const duracionTotal = 2500; // Duración total en milisegundos (2.5 segundos)
    const intervalo = 25; // Frecuencia de actualización
    const incremento = 100 / (duracionTotal / intervalo);
    
    const timer = setInterval(() => {
      this.progreso += incremento;
      //console.log(this.progreso)
      this.cd.detectChanges();
      if (this.progreso >= 100) {
        this.progreso = 100;
        this.cd.detectChanges();
        clearInterval(timer);
        // Activa la clase CSS de difuminado
        this.estaSaliendo = true;
        this.cd.detectChanges();
      
        // Espera a que termine el efecto CSS de opacidad (400ms) y notifica al padre
        setTimeout(() => {
          this.completado.emit();
        });
      }
    }, 30);
  }
}

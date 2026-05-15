import { Component, OnInit, ElementRef, Renderer2, ViewChild, ChangeDetectorRef } from '@angular/core';
import { ServLandCSSService } from '../../servicios/serv-land-css.service.js'; 
import { ImagesServiceService } from '../../servicios/ssic/images-service.service';
import { PublicacionesService } from '../../servicios/ssic/publicaciones.service.js';
import { VisitasService } from '../../servicios/ssic/visitas.service';
import { TranslateService } from '@ngx-translate/core';
import { FnzsIndicadoresService } from '../../servicios/ssic/fnzs-indicadores.service';
import { ComunicacionInternaService } from '../../servicios/comunicacion-interna.service.js';

@Component({
  selector: 'app-root',
  templateUrl: './index_component.component.html',
  standalone:false,
  styleUrls: [
    '../../styles/navegador.css',
    '../../styles/landing.css',
    '../../styles/input_group.css',
    '../../styles/login.css',
    '../../styles/images.css',
    '../../styles/buttons.css',
    '../../styles/loading.css',
    '../../styles/collection.css',
    '../../styles/collapsible.css',
    '../../styles/passValidate.css',
    '../../styles/parallax.css',
    '../../styles/modals.css',
    '../../styles/cards.css',
    '../../styles/page_landing_index.css',
    './index_component.component.css',
  ]
})
export class RaizComponent implements OnInit{
  public view_login_window:boolean = false;
  public header_login_window:string = '';
  public isCollapsedNavegador:boolean = true;
  message:any = null;
  public token_firebase_web:string;
  options = {};

  public fondoLoginSistemas:string;
  //public usuario: sessionModelo;
  //public contras: passwordsAngularModelo;
  //public email_user:string = "";
  //public process_reset_pass:string = "zero";
  //public user_token_text:string = "";
  //public code_verif_txt:string = "";

  public status: string = "";
  public module_working_token: any;
	public settings_crear_token: any;
	public settings_editar_token: any;
	public settings_consultar_token: any;
	public settings_eliminar_token: any;
	public settings_verdocs_token: any;
	public user_code_token: any;
	public user_info_token: any;
	public system_language_token: any;
	public type_process_module_token: any;
  public enlace_link_token: any;

  public mayusLogin:boolean = false;
  public numberLogin:boolean = false;
  public symbolLogin:boolean = false;

  //public mayusPrimera:boolean = true;
  //public numberPrimera:boolean = true;
  //public symbolPrimera:boolean = true;
  //public strengthClassPrimera:string = 'strengthPrimera password-strength';
  //public mayusConfirmacion:boolean = true;
  //public numberConfirmacion:boolean = true;
  //public symbolConfirmacion:boolean = true;
  //public strengthClassConfirmacion:string = 'strengthConfirmacion password-strength';

  //public eqpass:boolean = true;
  //public eqpassword:any;
  //public btnModalActPass:boolean = false;

  public visitasTotal:number = 0;

  public viewInicio:boolean = false;
  public identif: any;
  dataimglogo:any = [];

  public inpc:string = "---";
  public tasa_recargos:string = "---";
  public tipo_cmb_pdp:string = "---";
  public salario_minimo:string = "---";
  public salario_min_fronterizo:string = "---";
  public uma:string = "---";
  public udi:string = "---";
  public tiie:string = "---";

  public boolPublicaciones:boolean = false;
  publicaciones_lista:any = [];
  arrayDetallePublicaciones:any = [];
  //login
  //public show_pass_reset:boolean = false;
  //public visor_pass_active:boolean = false;
  //public porcentaje_barra:number = 0; 

  constructor(private cssService:ServLandCSSService,
    public indicadores_serv:FnzsIndicadoresService,
    public publicacionServ:PublicacionesService,
    public vis_serv:VisitasService,
    private translate:TranslateService,
    public imgService: ImagesServiceService,
    private cd: ChangeDetectorRef,
    private relInterna:ComunicacionInternaService) {
    this.token_firebase_web = "";
    //this.usuario = new sessionModelo("","","","");
    //this.contras = new passwordsAngularModelo('','','');
    this.cssService.cargaArchCss(["fuentes"]);
    this.fondoLoginSistemas = "background-image: url('../assets/images/modals/modal_login.png')!important;";
    translate.setDefaultLang('en');
    translate.use('es');
    this.header_login_window = "login_header";
  }

  ngOnInit(): void {
    this.lista_indicadores();
    this.lista_publicaciones_min();
    this.getRespuestaLoginUser();
    this.visitas_page();
    $(".indicator").addClass("noneView");
    var porcentajeCarga = 0;
    var intervalo = setInterval(() => {
      porcentajeCarga = porcentajeCarga +1;
      var porcentDiv = porcentajeCarga+'%';
      $(".h6loadingSeccion").html('cargando... '+porcentDiv);
      if (porcentajeCarga == 100) {
        clearInterval(intervalo);
        $("#iContent").removeClass("noneView");
        setTimeout(() => {
          $("#loadingSeccion").fadeOut("slow");
        },3000);
      }
    },30);
    //this.getTokenDeviceFire();
  }

  getRespuestaLoginUser(){
    this.relInterna.mensajeLoginUser$.subscribe(
      (mensaje:any) => {
        this.header_login_window = mensaje;
      }
    );
  }
  
  lista_indicadores(){
    this.indicadores_serv.verIndicadores().subscribe(
      response => {
        if (response.status == 'success') {
          this.inpc = response.inpc;
          this.tasa_recargos = response.tasa_recargos;
          this.tipo_cmb_pdp = response.tipo_cmb_pdp;
          this.salario_minimo = response.salario_minimo;
          this.salario_min_fronterizo = response.salario_min_fronterizo;
          this.uma = response.uma;
          this.udi = response.udi;
          //this.tiie = response.tiie;
          this.cd.detectChanges();
        }
      }, error => {console.log(error);}
    );

    this.indicadores_serv.indicadores_tiie_banxico().subscribe(
      response => {
        if (response.status == 'success') {
          this.tiie = response.valor;
          this.cd.detectChanges();
        }
      }, error => {console.log(error);}
    );
  }

  lista_publicaciones_min(){
    this.publicacionServ.verPublicacionesMin().subscribe(
      response => {
        if (response.status == 'success') {
          this.boolPublicaciones = true;
          this.publicaciones_lista = response.arrayPublicaciones;
          //console.log(this.arrayPublicacionesMin);
          this.cd.detectChanges();
        }
      }, error => {console.log(error);}
    );
  }

  visitas_page(){
    this.vis_serv.totalVisitas().subscribe(
      response => {
        if (response.status == 'success') {
          this.visitasTotal = response.total_visitas;
          //console.log(response.total_visitas+" "+this.visitasTotal);
          this.cd.detectChanges();
        }
      }, error => {console.log(error);}
    );
  }

  cambiaIdioma(event:any,lenguaje:any){
    let menu_idioma = $(event).parents("ul.menu_idioma");
    let botones = $(menu_idioma).find("a.btnIdioma");
    $(botones).removeClass("active_lang");
    $(event).addClass("active_lang");
    console.log(lenguaje);
    this.translate.use(lenguaje);
  }

  fixedMenu(){
    $(document).ready(
      function(){
        let windowTop:any = $(window).scrollTop();
        if (windowTop <= 218) {
          $("#content-fixed").removeClass("content-fixed");
        } else {
          if (!$("#content-fixed").hasClass("content-fixed")) {
            $("#content-fixed").addClass("content-fixed");
          }
        }
      }
    )
  }

  verPublicacion(event:any,token_publicacion:any){
    this.publicacionServ.detallePublicacion(token_publicacion).subscribe(
      response => {
        if (response.status == 'success') {
          this.arrayDetallePublicaciones = response.arrayPublicaciones;
          var elems = document.querySelectorAll('.parallax');
          //M.Parallax.init(elems, global.options);
        }
      }, error => {console.log(error);}
    );
  }

  verLoginWindow(){
    this.view_login_window = true;
  }
}

import { Component,OnInit, ElementRef, Renderer2, ViewChild } from '@angular/core';
import { ServLandCSSService } from './serv-land-css.service';
import * as M from 'materialize-css';
import { ServClientesService } from './components/landing/clientes/serv-clientes.service';
//import * as M from '../assets/materialize/materialize.min.js';
@Component({
  selector: 'app-root',
  templateUrl: './app.component.html',
  styleUrls: ['./app.component.css'],
  providers: [ServClientesService]
})
export class IndexComponent  implements OnInit{
    title = 'angularsos';
    options = {};
    public identif: any;
    public token: any;

    @ViewChild('divHeadTNosotros') divHeadTNosotros: ElementRef = {} as ElementRef;
    @ViewChild('divHeadTSoluciones') divHeadTSoluciones: ElementRef = {} as ElementRef;
    @ViewChild('divHeadTContactanos') divHeadTContactanos: ElementRef = {} as ElementRef;
    @ViewChild('divHeadTDescargas') divHeadTDescargas: ElementRef = {} as ElementRef;
    @ViewChild('divHeadTClientAccess') divHeadTClientAccess: ElementRef = {} as ElementRef;
    @ViewChild('divHeadTProvvAccess') divHeadTProvvAccess: ElementRef = {} as ElementRef;

    @ViewChild('contenidoCuerpo') contenidoCuerpo: ElementRef = {} as ElementRef;
    @ViewChild('divNosotros') divNosotros: ElementRef = {} as ElementRef;
	@ViewChild('divNueSoluciones') divNueSoluciones: ElementRef = {} as ElementRef;
	@ViewChild('divContactanos') divContactanos: ElementRef = {} as ElementRef;
	@ViewChild('divDescargas') divDescargas: ElementRef = {} as ElementRef;
	@ViewChild('divClientAccess') divClientAccess: ElementRef = {} as ElementRef;
	@ViewChild('divProvvAccess') divProvvAccess: ElementRef = {} as ElementRef;
    constructor(private renderer:Renderer2, private _ServLandCSSService:ServLandCSSService,
        public _ServClientesService: ServClientesService) {
        _ServLandCSSService.cargaArchCss(["fuentes","landing/headerPrincipal"]);
        this.identif = _ServClientesService.getIdentifUsuario();
    }

    ngOnInit(): void {
        //modal
            var elemsModal = document.querySelectorAll('.modal');
            var instancesModal = M.Modal.init(elemsModal, this.options);

        //slider
            var elemsSlider = document.querySelectorAll('.slider');
            var instancesSlider = M.Slider.init(elemsSlider, this.options);
    }

    verNosotros(){
        this.renderer.addClass(this.contenidoCuerpo.nativeElement,'noneView');
        this.renderer.removeClass(this.divNosotros.nativeElement,'noneView');
        this.renderer.removeClass(this.divHeadTNosotros.nativeElement,'noneView');
    }

    cierraNosotros(){
        this.renderer.addClass(this.divHeadTNosotros.nativeElement,'noneView');
        this.renderer.addClass(this.divNosotros.nativeElement,'noneView');
        this.renderer.removeClass(this.contenidoCuerpo.nativeElement,'noneView');
    }

    verSoluciones(){
        this.renderer.addClass(this.contenidoCuerpo.nativeElement,'noneView');
        this.renderer.removeClass(this.divNueSoluciones.nativeElement,'noneView');
        this.renderer.removeClass(this.divHeadTSoluciones.nativeElement,'noneView');
    }

    cierraSoluciones(){
        this.renderer.addClass(this.divHeadTSoluciones.nativeElement,'noneView');
        this.renderer.addClass(this.divNueSoluciones.nativeElement,'noneView');
        this.renderer.removeClass(this.contenidoCuerpo.nativeElement,'noneView');
    }

    verContacto(){
        this.renderer.addClass(this.contenidoCuerpo.nativeElement,'noneView');
        this.renderer.removeClass(this.divContactanos.nativeElement,'noneView');
        this.renderer.removeClass(this.divHeadTContactanos.nativeElement,'noneView');
    }

    cierraContacto(){
        this.renderer.addClass(this.divContactanos.nativeElement,'noneView');
        this.renderer.addClass(this.divHeadTContactanos.nativeElement,'noneView');
        this.renderer.removeClass(this.contenidoCuerpo.nativeElement,'noneView');
    }

    verDescargas(){
        this.renderer.addClass(this.contenidoCuerpo.nativeElement,'noneView');
        this.renderer.removeClass(this.divDescargas.nativeElement,'noneView');
        this.renderer.removeClass(this.divHeadTDescargas.nativeElement,'noneView');
    }

    cierraDescargas(){
        this.renderer.addClass(this.divDescargas.nativeElement,'noneView');
        this.renderer.addClass(this.divHeadTDescargas.nativeElement,'noneView');
        this.renderer.removeClass(this.contenidoCuerpo.nativeElement,'noneView');
    }

	verLogRegClientes(){
        this.renderer.addClass(this.contenidoCuerpo.nativeElement,'noneView');
        this.renderer.removeClass(this.divClientAccess.nativeElement,'noneView');
        this.renderer.removeClass(this.divHeadTClientAccess.nativeElement,'noneView');
    }

    cierraLogRegClientes(){
        this.renderer.addClass(this.divHeadTClientAccess.nativeElement,'noneView');
        this.renderer.addClass(this.divClientAccess.nativeElement,'noneView');
        this.renderer.removeClass(this.contenidoCuerpo.nativeElement,'noneView');
    }

	verLogRegProveedores(){
        this.renderer.addClass(this.contenidoCuerpo.nativeElement,'noneView');
        this.renderer.removeClass(this.divProvvAccess.nativeElement,'noneView');
        this.renderer.removeClass(this.divHeadTProvvAccess.nativeElement,'noneView');
    }

    cierraLogRegProveedores(){
        this.renderer.addClass(this.divHeadTProvvAccess.nativeElement,'noneView');
        this.renderer.addClass(this.divProvvAccess.nativeElement,'noneView');
        this.renderer.removeClass(this.contenidoCuerpo.nativeElement,'noneView');
    }

}

import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZonelessChangeDetection } from '@angular/core';
import { NavegadorPrincipalComponent } from './navegador_principal.component';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { TranslateModule } from '@ngx-translate/core';
import { RouterTestingModule } from '@angular/router/testing';
import { NgbModule } from '@ng-bootstrap/ng-bootstrap';
import { DrawerModule } from 'primeng/drawer';
import { TreeModule } from 'primeng/tree';
import { ToastModule } from 'primeng/toast';
import { DialogModule } from 'primeng/dialog';
import { AvatarModule } from 'primeng/avatar';
import { MessageService } from 'primeng/api';
import { SentinelArkManager } from '../../../../servicios/shared/security/sentinel-ark-manager';
import { SessionContextService } from '../../../../servicios/shared/security/session-context';
import { EmpresasServService } from '../../../../servicios/modulo_configuracion_general/empresas-serv.service';
import { of } from 'rxjs';

describe('NavegadorPrincipalComponent', () => {
  let component: NavegadorPrincipalComponent;
  let fixture: ComponentFixture<NavegadorPrincipalComponent>;
  let sessionMock: any;
  let empServiceMock: any;

  beforeEach(async () => {
    const sentinelMock = {
      getIdentifUsuario: () => ({ name: 'Test User', avatar: 'test-avatar.png' }),
      usuario_logout_main: () => of({ status: 'success' })
    };

    sessionMock = {
      modulos$: of([]),
      empresa$: () => of(null),
      empresa_data: { es_administradora: false, company_name_short: 'Test Co', logotypo: 'logo.png' },
      lenguaje$: of('es'),
      lenguaje: 'es',
      selectEmpresaVinc: jasmine.createSpy('selectEmpresaVinc').and.returnValue(of({ large_token_access: 'token123' })),
      setEmpresa: jasmine.createSpy('setEmpresa'),
      loadModulosList: jasmine.createSpy('loadModulosList'),
      loadSettingsList: jasmine.createSpy('loadSettingsList')
    };

    empServiceMock = {
      listaEmpresasVinc: jasmine.createSpy('listaEmpresasVinc').and.returnValue(of({ status: 'success', emp_result: [] }))
    };

    await TestBed.configureTestingModule({
      declarations: [ NavegadorPrincipalComponent ],
      imports: [
        HttpClientTestingModule,
        TranslateModule.forRoot(),
        RouterTestingModule,
        NgbModule,
        DrawerModule,
        TreeModule,
        ToastModule,
        DialogModule,
        AvatarModule
      ],
      providers: [
        provideZonelessChangeDetection(),
        MessageService,
        { provide: SentinelArkManager, useValue: sentinelMock },
        { provide: SessionContextService, useValue: sessionMock },
        { provide: EmpresasServService, useValue: empServiceMock }
      ]
    })
    .compileComponents();

    fixture = TestBed.createComponent(NavegadorPrincipalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });

  it('should change company reactively when cambiarEmpresa is called', () => {
    component.cambiarEmpresa('emp_token_abc');
    expect(sessionMock.selectEmpresaVinc).toHaveBeenCalledWith('emp_token_abc');
    expect(sessionMock.setEmpresa).toHaveBeenCalled();
    expect(sessionMock.loadModulosList).toHaveBeenCalled();
    expect(sessionMock.loadSettingsList).toHaveBeenCalled();
    expect(component.modalEmpresasVinculadasAlUsuarioVisible).toBeFalse();
  });
});

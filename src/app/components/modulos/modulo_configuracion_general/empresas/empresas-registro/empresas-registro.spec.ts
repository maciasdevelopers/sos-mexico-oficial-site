import { ComponentFixture, TestBed } from '@angular/core/testing';
import { ConfigGralEmpresasRegistroComponent } from './empresas-registro';
import { provideZonelessChangeDetection } from '@angular/core';
import { NO_ERRORS_SCHEMA } from '@angular/core';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { TranslateModule } from '@ngx-translate/core';
import { EmpresasServService } from '../../../../../servicios/modulo_configuracion_general/empresas-serv.service';
import { ValidatorServService } from '../../../../../servicios/shared/forms/validator-serv.service';
import { SessionContextService } from '../../../../../servicios/shared/security/session-context';
import { of } from 'rxjs';

describe('ConfigGralEmpresasRegistroComponent', () => {
  let component: ConfigGralEmpresasRegistroComponent;
  let fixture: ComponentFixture<ConfigGralEmpresasRegistroComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ConfigGralEmpresasRegistroComponent],
      imports: [
        HttpClientTestingModule,
        TranslateModule.forRoot()
      ],
      providers: [
        provideZonelessChangeDetection(),
        {
          provide: EmpresasServService,
          useValue: {
            regimen_fiscal_catalogo: () => of({ status: 'success', regimenes: [] }),
            paises_ssic_catalogo: () => of({ status: 'success', paises: [] })
          }
        },
        {
          provide: ValidatorServService,
          useValue: {
            strFilter: () => true,
            filtroRFC: () => true,
            filtroCURP: () => true,
            filtroNum: () => true
          }
        },
        {
          provide: SessionContextService,
          useValue: {
            lenguaje$: of('es')
          }
        }
      ],
      schemas: [NO_ERRORS_SCHEMA]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ConfigGralEmpresasRegistroComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

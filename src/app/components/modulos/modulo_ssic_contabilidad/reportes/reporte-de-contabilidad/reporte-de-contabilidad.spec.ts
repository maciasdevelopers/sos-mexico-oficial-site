import { ComponentFixture, TestBed } from '@angular/core/testing';
import { provideZonelessChangeDetection, NO_ERRORS_SCHEMA } from '@angular/core';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { TranslateModule } from '@ngx-translate/core';
import { ReporteDeContabilidad } from './reporte-de-contabilidad';
import { SentinelArkManager } from '../../../../../servicios/sentinel-ark-manager';
import { ValidatorServService } from '../../../../../servicios/validator-serv.service';
import { ContabilidadReportesService } from '../../../../../servicios/ssic/contabilidad-reportes-service';
import { DescargaExcel } from '../../../../../servicios/descarga-excel';
import { ComunicacionInternaService } from '../../../../../servicios/comunicacion-interna.service';

describe('ReporteDeContabilidad', () => {
  let component: ReporteDeContabilidad;
  let fixture: ComponentFixture<ReporteDeContabilidad>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      imports: [HttpClientTestingModule, TranslateModule.forRoot()],
      declarations: [ReporteDeContabilidad],
      providers: [
        provideZonelessChangeDetection(),
        SentinelArkManager,
        ValidatorServService,
        ContabilidadReportesService,
        DescargaExcel,
        ComunicacionInternaService
      ],
      schemas: [NO_ERRORS_SCHEMA]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ReporteDeContabilidad);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

import { ComponentFixture, TestBed } from '@angular/core/testing';

import { EgresosLogisticaDeCompras } from './logistica-de-compras';
import { provideZonelessChangeDetection, NO_ERRORS_SCHEMA } from '@angular/core';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { TranslateModule } from '@ngx-translate/core';
import { MessageService } from 'primeng/api';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

describe('EgresosLogisticaDeCompras', () => {
  let component: EgresosLogisticaDeCompras;
  let fixture: ComponentFixture<EgresosLogisticaDeCompras>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [EgresosLogisticaDeCompras],
      imports: [
        HttpClientTestingModule,
        TranslateModule.forRoot(),
        FormsModule,
        ReactiveFormsModule
      ],
      providers: [
        provideZonelessChangeDetection(),
        MessageService
      ],
      schemas: [NO_ERRORS_SCHEMA]
    })
    .compileComponents();

    fixture = TestBed.createComponent(EgresosLogisticaDeCompras);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LogisticaRegistraLlegadaFechaComponent } from './logistica-registra-llegada-fecha-component';
import { provideZonelessChangeDetection, NO_ERRORS_SCHEMA } from '@angular/core';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { TranslateModule } from '@ngx-translate/core';
import { MessageService } from 'primeng/api';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

describe('LogisticaRegistraLlegadaFechaComponent', () => {
  let component: LogisticaRegistraLlegadaFechaComponent;
  let fixture: ComponentFixture<LogisticaRegistraLlegadaFechaComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [LogisticaRegistraLlegadaFechaComponent],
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

    fixture = TestBed.createComponent(LogisticaRegistraLlegadaFechaComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

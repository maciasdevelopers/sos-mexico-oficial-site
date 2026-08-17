import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LogisticaAutorizaLlegadaComponent } from './logistica-autoriza-llegada-component';
import { provideZonelessChangeDetection, NO_ERRORS_SCHEMA } from '@angular/core';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { TranslateModule } from '@ngx-translate/core';
import { MessageService } from 'primeng/api';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

describe('LogisticaAutorizaLlegadaComponent', () => {
  let component: LogisticaAutorizaLlegadaComponent;
  let fixture: ComponentFixture<LogisticaAutorizaLlegadaComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [LogisticaAutorizaLlegadaComponent],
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

    fixture = TestBed.createComponent(LogisticaAutorizaLlegadaComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

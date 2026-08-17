import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LogisticaMonitorComponent } from './logistica-monitor-component';
import { provideZonelessChangeDetection, NO_ERRORS_SCHEMA } from '@angular/core';
import { HttpClientTestingModule } from '@angular/common/http/testing';
import { TranslateModule } from '@ngx-translate/core';
import { MessageService } from 'primeng/api';
import { FormsModule, ReactiveFormsModule } from '@angular/forms';

describe('LogisticaMonitorComponent', () => {
  let component: LogisticaMonitorComponent;
  let fixture: ComponentFixture<LogisticaMonitorComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [LogisticaMonitorComponent],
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

    fixture = TestBed.createComponent(LogisticaMonitorComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

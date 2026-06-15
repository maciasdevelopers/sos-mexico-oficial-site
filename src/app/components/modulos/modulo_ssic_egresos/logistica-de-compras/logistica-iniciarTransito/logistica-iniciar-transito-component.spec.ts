import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LogisticaIniciarTransitoComponent } from './logistica-iniciar-transito-component';

describe('LogisticaIniciarTransitoComponent', () => {
  let component: LogisticaIniciarTransitoComponent;
  let fixture: ComponentFixture<LogisticaIniciarTransitoComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [LogisticaIniciarTransitoComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(LogisticaIniciarTransitoComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

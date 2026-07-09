import { ComponentFixture, TestBed } from '@angular/core/testing';

import { LogisticaContinuarRutaComponent } from './logistica-continuar-ruta-component';

describe('LogisticaContinuarRutaComponent', () => {
  let component: LogisticaContinuarRutaComponent;
  let fixture: ComponentFixture<LogisticaContinuarRutaComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [LogisticaContinuarRutaComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(LogisticaContinuarRutaComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

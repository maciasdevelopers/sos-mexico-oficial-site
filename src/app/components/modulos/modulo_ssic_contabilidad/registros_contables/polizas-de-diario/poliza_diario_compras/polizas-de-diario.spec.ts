import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PolizasDeDiario } from './polizas-de-diario';

describe('PolizasDeDiario', () => {
  let component: PolizasDeDiario;
  let fixture: ComponentFixture<PolizasDeDiario>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [PolizasDeDiario]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PolizasDeDiario);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

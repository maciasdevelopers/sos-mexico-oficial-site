import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PolizaDeDiario } from './poliza_diario';

describe('PolizaDeDiario', () => {
  let component: PolizaDeDiario;
  let fixture: ComponentFixture<PolizaDeDiario>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [PolizaDeDiario]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PolizaDeDiario);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

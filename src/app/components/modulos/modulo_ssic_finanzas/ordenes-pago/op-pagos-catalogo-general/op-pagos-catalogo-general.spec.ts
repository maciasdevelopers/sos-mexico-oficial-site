import { ComponentFixture, TestBed } from '@angular/core/testing';

import { OpPagosCatalogoGeneral } from './op-pagos-catalogo-general';

describe('OpPagosCatalogoGeneral', () => {
  let component: OpPagosCatalogoGeneral;
  let fixture: ComponentFixture<OpPagosCatalogoGeneral>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [OpPagosCatalogoGeneral]
    })
    .compileComponents();

    fixture = TestBed.createComponent(OpPagosCatalogoGeneral);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

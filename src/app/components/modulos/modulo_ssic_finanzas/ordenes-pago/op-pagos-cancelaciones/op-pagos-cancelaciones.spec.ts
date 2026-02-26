import { ComponentFixture, TestBed } from '@angular/core/testing';

import { OpPagosCancelaciones } from './op-pagos-cancelaciones';

describe('OpPagosCancelaciones', () => {
  let component: OpPagosCancelaciones;
  let fixture: ComponentFixture<OpPagosCancelaciones>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [OpPagosCancelaciones]
    })
    .compileComponents();

    fixture = TestBed.createComponent(OpPagosCancelaciones);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

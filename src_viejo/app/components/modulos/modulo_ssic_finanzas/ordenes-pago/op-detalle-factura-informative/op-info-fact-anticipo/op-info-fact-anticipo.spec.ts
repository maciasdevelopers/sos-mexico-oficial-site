import { ComponentFixture, TestBed } from '@angular/core/testing';

import { OpDetalleFactAnticipo } from './op-info-fact-anticipo';

describe('OpDetalleFactAnticipo', () => {
  let component: OpDetalleFactAnticipo;
  let fixture: ComponentFixture<OpDetalleFactAnticipo>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [OpDetalleFactAnticipo]
    })
    .compileComponents();

    fixture = TestBed.createComponent(OpDetalleFactAnticipo);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

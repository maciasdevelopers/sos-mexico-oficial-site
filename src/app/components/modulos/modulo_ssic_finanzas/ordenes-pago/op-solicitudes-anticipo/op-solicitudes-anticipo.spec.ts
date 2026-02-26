import { ComponentFixture, TestBed } from '@angular/core/testing';

import { OpSolicitudesAnticipo } from './op-solicitudes-anticipo';

describe('OpSolicitudesAnticipo', () => {
  let component: OpSolicitudesAnticipo;
  let fixture: ComponentFixture<OpSolicitudesAnticipo>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [OpSolicitudesAnticipo]
    })
    .compileComponents();

    fixture = TestBed.createComponent(OpSolicitudesAnticipo);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

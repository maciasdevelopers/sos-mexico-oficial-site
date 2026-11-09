import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ProveedorInfoCreditos } from './proveedor-info-creditos';

describe('ProveedorInfoCreditos', () => {
  let component: ProveedorInfoCreditos;
  let fixture: ComponentFixture<ProveedorInfoCreditos>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ProveedorInfoCreditos]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ProveedorInfoCreditos);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ProveedorInfoContactos } from './proveedor-info-contactos';

describe('ProveedorInfoContactos', () => {
  let component: ProveedorInfoContactos;
  let fixture: ComponentFixture<ProveedorInfoContactos>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ProveedorInfoContactos]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ProveedorInfoContactos);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

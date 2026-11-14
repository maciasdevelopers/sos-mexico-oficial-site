import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ProveedorInfoDocFiscales } from './proveedor-info-doc-fiscales';

describe('ProveedorInfoDocFiscales', () => {
  let component: ProveedorInfoDocFiscales;
  let fixture: ComponentFixture<ProveedorInfoDocFiscales>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ProveedorInfoDocFiscales]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ProveedorInfoDocFiscales);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

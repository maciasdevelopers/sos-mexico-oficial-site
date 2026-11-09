import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ProveedorInfoPagosEnExceso } from './proveedor-info-pexceso';

describe('ProveedorInfoPagosEnExceso', () => {
  let component: ProveedorInfoPagosEnExceso;
  let fixture: ComponentFixture<ProveedorInfoPagosEnExceso>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ProveedorInfoPagosEnExceso]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ProveedorInfoPagosEnExceso);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

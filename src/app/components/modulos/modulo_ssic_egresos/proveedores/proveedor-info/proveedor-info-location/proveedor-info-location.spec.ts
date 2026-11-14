import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ProveedorInfoLocation } from './proveedor-info-location';

describe('ProveedorInfoLocation', () => {
  let component: ProveedorInfoLocation;
  let fixture: ComponentFixture<ProveedorInfoLocation>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ProveedorInfoLocation]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ProveedorInfoLocation);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

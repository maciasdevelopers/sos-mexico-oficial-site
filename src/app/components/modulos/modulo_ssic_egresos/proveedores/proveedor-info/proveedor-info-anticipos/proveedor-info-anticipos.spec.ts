import { ComponentFixture, TestBed } from '@angular/core/testing';

import { ProveedorInfoAnticipos } from './proveedor-info-anticipos';

describe('ProveedorInfoAnticipos', () => {
  let component: ProveedorInfoAnticipos;
  let fixture: ComponentFixture<ProveedorInfoAnticipos>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ProveedorInfoAnticipos]
    })
    .compileComponents();

    fixture = TestBed.createComponent(ProveedorInfoAnticipos);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

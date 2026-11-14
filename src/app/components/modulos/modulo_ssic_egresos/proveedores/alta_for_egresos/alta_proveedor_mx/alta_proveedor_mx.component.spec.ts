import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AltaProvEgresosNacionalComponent } from './alta_proveedor_mx.component';

describe('AltaProvEgresosNacionalComponent', () => {
  let component: AltaProvEgresosNacionalComponent;
  let fixture: ComponentFixture<AltaProvEgresosNacionalComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AltaProvEgresosNacionalComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(AltaProvEgresosNacionalComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

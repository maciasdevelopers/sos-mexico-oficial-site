import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SpermisosUserContabilidad } from './spermisos-user-contabilidad';

describe('SpermisosUserContabilidad', () => {
  let component: SpermisosUserContabilidad;
  let fixture: ComponentFixture<SpermisosUserContabilidad>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [SpermisosUserContabilidad]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SpermisosUserContabilidad);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SpermisosUserIngresos } from './spermisos-user-ingresos';

describe('SpermisosUserIngresos', () => {
  let component: SpermisosUserIngresos;
  let fixture: ComponentFixture<SpermisosUserIngresos>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [SpermisosUserIngresos]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SpermisosUserIngresos);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

import { ComponentFixture, TestBed } from '@angular/core/testing';

import { UserPermisosContabilidad } from './user-permisos-contabilidad';

describe('UserPermisosContabilidad', () => {
  let component: UserPermisosContabilidad;
  let fixture: ComponentFixture<UserPermisosContabilidad>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [UserPermisosContabilidad]
    })
    .compileComponents();

    fixture = TestBed.createComponent(UserPermisosContabilidad);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

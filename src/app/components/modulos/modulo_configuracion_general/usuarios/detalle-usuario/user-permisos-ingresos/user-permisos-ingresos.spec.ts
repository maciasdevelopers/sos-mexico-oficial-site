import { ComponentFixture, TestBed } from '@angular/core/testing';

import { UserPermisosIngresos } from './user-permisos-ingresos';

describe('UserPermisosIngresos', () => {
  let component: UserPermisosIngresos;
  let fixture: ComponentFixture<UserPermisosIngresos>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [UserPermisosIngresos]
    })
    .compileComponents();

    fixture = TestBed.createComponent(UserPermisosIngresos);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

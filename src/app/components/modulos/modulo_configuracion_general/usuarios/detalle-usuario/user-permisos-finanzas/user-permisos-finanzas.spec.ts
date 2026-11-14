import { ComponentFixture, TestBed } from '@angular/core/testing';

import { UserPermisosFinanzas } from './user-permisos-finanzas';

describe('UserPermisosFinanzas', () => {
  let component: UserPermisosFinanzas;
  let fixture: ComponentFixture<UserPermisosFinanzas>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [UserPermisosFinanzas]
    })
    .compileComponents();

    fixture = TestBed.createComponent(UserPermisosFinanzas);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

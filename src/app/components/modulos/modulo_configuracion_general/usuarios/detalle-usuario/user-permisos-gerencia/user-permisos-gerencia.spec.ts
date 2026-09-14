import { ComponentFixture, TestBed } from '@angular/core/testing';

import { UserPermisosGerencia } from './user-permisos-gerencia';

describe('UserPermisosGerencia', () => {
  let component: UserPermisosGerencia;
  let fixture: ComponentFixture<UserPermisosGerencia>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [UserPermisosGerencia]
    })
    .compileComponents();

    fixture = TestBed.createComponent(UserPermisosGerencia);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

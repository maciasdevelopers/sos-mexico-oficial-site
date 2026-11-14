import { ComponentFixture, TestBed } from '@angular/core/testing';

import { UserPermisosModules } from './user-permisos-modules';

describe('UserPermisosModules', () => {
  let component: UserPermisosModules;
  let fixture: ComponentFixture<UserPermisosModules>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [UserPermisosModules]
    })
    .compileComponents();

    fixture = TestBed.createComponent(UserPermisosModules);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

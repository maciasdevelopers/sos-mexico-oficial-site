import { ComponentFixture, TestBed } from '@angular/core/testing';

import { UserPermisosVhumano } from './user-permisos-vhumano';

describe('UserPermisosVhumano', () => {
  let component: UserPermisosVhumano;
  let fixture: ComponentFixture<UserPermisosVhumano>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [UserPermisosVhumano]
    })
    .compileComponents();

    fixture = TestBed.createComponent(UserPermisosVhumano);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

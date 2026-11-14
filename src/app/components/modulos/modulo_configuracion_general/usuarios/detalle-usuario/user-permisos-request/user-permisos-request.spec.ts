import { ComponentFixture, TestBed } from '@angular/core/testing';

import { UserPermisosRequest } from './user-permisos-request';

describe('UserPermisosRequest', () => {
  let component: UserPermisosRequest;
  let fixture: ComponentFixture<UserPermisosRequest>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [UserPermisosRequest]
    })
    .compileComponents();

    fixture = TestBed.createComponent(UserPermisosRequest);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

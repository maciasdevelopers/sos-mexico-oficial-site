import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SpermisosUserRequest } from './spermisos-user-request';

describe('SpermisosUserRequest', () => {
  let component: SpermisosUserRequest;
  let fixture: ComponentFixture<SpermisosUserRequest>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [SpermisosUserRequest]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SpermisosUserRequest);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

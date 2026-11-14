import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AdminSoporteHome } from './admin-soporte-home';

describe('AdminSoporteHome', () => {
  let component: AdminSoporteHome;
  let fixture: ComponentFixture<AdminSoporteHome>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [AdminSoporteHome]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AdminSoporteHome);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

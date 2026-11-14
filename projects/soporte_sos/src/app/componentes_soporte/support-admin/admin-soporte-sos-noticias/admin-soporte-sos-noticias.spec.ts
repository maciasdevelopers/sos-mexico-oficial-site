import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AdminSoporteSosNoticias } from './admin-soporte-sos-noticias';

describe('AdminSoporteSosNoticias', () => {
  let component: AdminSoporteSosNoticias;
  let fixture: ComponentFixture<AdminSoporteSosNoticias>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [AdminSoporteSosNoticias]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AdminSoporteSosNoticias);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

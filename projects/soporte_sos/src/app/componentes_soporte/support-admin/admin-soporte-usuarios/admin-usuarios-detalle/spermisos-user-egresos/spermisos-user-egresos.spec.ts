import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SpermisosUserEgresos } from './spermisos-user-egresos';

describe('SpermisosUserEgresos', () => {
  let component: SpermisosUserEgresos;
  let fixture: ComponentFixture<SpermisosUserEgresos>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [SpermisosUserEgresos]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SpermisosUserEgresos);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

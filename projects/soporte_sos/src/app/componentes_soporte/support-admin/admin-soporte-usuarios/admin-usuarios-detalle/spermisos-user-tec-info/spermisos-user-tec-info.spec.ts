import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SpermisosUserTecInfo } from './spermisos-user-tec-info';

describe('SpermisosUserTecInfo', () => {
  let component: SpermisosUserTecInfo;
  let fixture: ComponentFixture<SpermisosUserTecInfo>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [SpermisosUserTecInfo]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SpermisosUserTecInfo);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

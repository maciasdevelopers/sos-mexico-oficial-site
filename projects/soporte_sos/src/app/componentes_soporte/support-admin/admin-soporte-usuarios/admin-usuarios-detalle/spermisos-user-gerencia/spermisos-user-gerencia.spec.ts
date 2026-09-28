import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SpermisosUserGerencia } from './spermisos-user-gerencia';

describe('SpermisosUserGerencia', () => {
  let component: SpermisosUserGerencia;
  let fixture: ComponentFixture<SpermisosUserGerencia>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [SpermisosUserGerencia]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SpermisosUserGerencia);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

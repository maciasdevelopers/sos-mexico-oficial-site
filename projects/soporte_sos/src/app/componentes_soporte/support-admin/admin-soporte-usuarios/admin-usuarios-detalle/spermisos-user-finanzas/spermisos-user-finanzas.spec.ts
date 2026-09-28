import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SpermisosUserFinanzas } from './spermisos-user-finanzas';

describe('SpermisosUserFinanzas', () => {
  let component: SpermisosUserFinanzas;
  let fixture: ComponentFixture<SpermisosUserFinanzas>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [SpermisosUserFinanzas]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SpermisosUserFinanzas);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

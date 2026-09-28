import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SpermisosUserVhumano } from './spermisos-user-vhumano';

describe('SpermisosUserVhumano', () => {
  let component: SpermisosUserVhumano;
  let fixture: ComponentFixture<SpermisosUserVhumano>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [SpermisosUserVhumano]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SpermisosUserVhumano);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

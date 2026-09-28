import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SpermisosUserModules } from './spermisos-user-modules';

describe('SpermisosUserModules', () => {
  let component: SpermisosUserModules;
  let fixture: ComponentFixture<SpermisosUserModules>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [SpermisosUserModules]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SpermisosUserModules);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

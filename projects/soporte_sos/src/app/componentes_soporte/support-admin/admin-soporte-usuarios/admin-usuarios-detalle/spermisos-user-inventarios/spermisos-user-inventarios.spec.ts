import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SpermisosUserInventarios } from './spermisos-user-inventarios';

describe('SpermisosUserInventarios', () => {
  let component: SpermisosUserInventarios;
  let fixture: ComponentFixture<SpermisosUserInventarios>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [SpermisosUserInventarios]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SpermisosUserInventarios);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

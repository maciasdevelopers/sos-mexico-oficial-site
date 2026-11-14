import { ComponentFixture, TestBed } from '@angular/core/testing';

import { SpermisosUserProdprocess } from './spermisos-user-prodprocess';

describe('SpermisosUserProdprocess', () => {
  let component: SpermisosUserProdprocess;
  let fixture: ComponentFixture<SpermisosUserProdprocess>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [SpermisosUserProdprocess]
    })
    .compileComponents();

    fixture = TestBed.createComponent(SpermisosUserProdprocess);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PolizaGlobalVentIngr } from './poliza-global-vent-ingr';

describe('PolizaGlobalVentIngr', () => {
  let component: PolizaGlobalVentIngr;
  let fixture: ComponentFixture<PolizaGlobalVentIngr>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [PolizaGlobalVentIngr]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PolizaGlobalVentIngr);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

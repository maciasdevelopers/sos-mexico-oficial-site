import { ComponentFixture, TestBed } from '@angular/core/testing';

import { PolizaIntercompanias } from './poliza-intercompanias';

describe('PolizaIntercompanias', () => {
  let component: PolizaIntercompanias;
  let fixture: ComponentFixture<PolizaIntercompanias>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [PolizaIntercompanias]
    })
    .compileComponents();

    fixture = TestBed.createComponent(PolizaIntercompanias);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

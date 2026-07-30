import { ComponentFixture, TestBed } from '@angular/core/testing';

import { OpDetalleFactIMSS } from './op-info-fact-imss';

describe('OpDetalleFactIMSS', () => {
  let component: OpDetalleFactIMSS;
  let fixture: ComponentFixture<OpDetalleFactIMSS>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [OpDetalleFactIMSS]
    })
    .compileComponents();

    fixture = TestBed.createComponent(OpDetalleFactIMSS);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

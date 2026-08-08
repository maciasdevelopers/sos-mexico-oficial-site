import { ComponentFixture, TestBed } from '@angular/core/testing';

import { OpDetalleFactImpFed } from './op-info-fact-impfed';

describe('OpDetalleFactImpFed', () => {
  let component: OpDetalleFactImpFed;
  let fixture: ComponentFixture<OpDetalleFactImpFed>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [OpDetalleFactImpFed]
    })
    .compileComponents();

    fixture = TestBed.createComponent(OpDetalleFactImpFed);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

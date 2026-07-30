import { ComponentFixture, TestBed } from '@angular/core/testing';

import { OpDetalleFactNomiEF } from './op-info-fact-nomina-efect';

describe('OpDetalleFactNomiEF', () => {
  let component: OpDetalleFactNomiEF;
  let fixture: ComponentFixture<OpDetalleFactNomiEF>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [OpDetalleFactNomiEF]
    })
    .compileComponents();

    fixture = TestBed.createComponent(OpDetalleFactNomiEF);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

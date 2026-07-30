import { ComponentFixture, TestBed } from '@angular/core/testing';

import { OpDetalleFactNomiESP } from './op-info-fact-nomina-esp';

describe('OpDetalleFactNomiESP', () => {
  let component: OpDetalleFactNomiESP;
  let fixture: ComponentFixture<OpDetalleFactNomiESP>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [OpDetalleFactNomiESP]
    })
    .compileComponents();

    fixture = TestBed.createComponent(OpDetalleFactNomiESP);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

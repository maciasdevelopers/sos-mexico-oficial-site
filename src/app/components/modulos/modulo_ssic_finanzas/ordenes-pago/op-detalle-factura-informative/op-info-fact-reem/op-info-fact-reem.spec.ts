import { ComponentFixture, TestBed } from '@angular/core/testing';

import { OpDetalleFactReembolso } from './op-info-fact-reem';

describe('OpDetalleFactReembolso', () => {
  let component: OpDetalleFactReembolso;
  let fixture: ComponentFixture<OpDetalleFactReembolso>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [OpDetalleFactReembolso]
    })
    .compileComponents();

    fixture = TestBed.createComponent(OpDetalleFactReembolso);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

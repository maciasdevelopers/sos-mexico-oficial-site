import { ComponentFixture, TestBed } from '@angular/core/testing';

import { OpDeudorDeuda } from './op-deudor-deuda';

describe('OpDeudorDeuda', () => {
  let component: OpDeudorDeuda;
  let fixture: ComponentFixture<OpDeudorDeuda>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [OpDeudorDeuda]
    })
    .compileComponents();

    fixture = TestBed.createComponent(OpDeudorDeuda);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

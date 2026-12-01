import { ComponentFixture, TestBed } from '@angular/core/testing';

import { OpDeudorRegmovim } from './op-deudor-regmovim';

describe('OpDeudorRegmovim', () => {
  let component: OpDeudorRegmovim;
  let fixture: ComponentFixture<OpDeudorRegmovim>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [OpDeudorRegmovim]
    })
    .compileComponents();

    fixture = TestBed.createComponent(OpDeudorRegmovim);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

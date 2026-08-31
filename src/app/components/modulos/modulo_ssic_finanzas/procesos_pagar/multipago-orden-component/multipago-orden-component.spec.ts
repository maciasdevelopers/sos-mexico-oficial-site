import { ComponentFixture, TestBed } from '@angular/core/testing';

import { MultiPagoOrdenComponent } from './multipago-orden-component';

describe('MultiPagoOrdenComponent', () => {
  let component: MultiPagoOrdenComponent;
  let fixture: ComponentFixture<MultiPagoOrdenComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [MultiPagoOrdenComponent]
    })
    .compileComponents();

    fixture = TestBed.createComponent(MultiPagoOrdenComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

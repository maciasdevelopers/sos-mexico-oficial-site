import { ComponentFixture, TestBed } from '@angular/core/testing';

import { CalculoAportacionesSegSocialComponent } from './calculo_aport_seg_social.component';

describe('CatalogosComponent', () => {
  let component: CalculoAportacionesSegSocialComponent;
  let fixture: ComponentFixture<CalculoAportacionesSegSocialComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ CalculoAportacionesSegSocialComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(CalculoAportacionesSegSocialComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

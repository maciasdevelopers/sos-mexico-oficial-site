import { ComponentFixture, TestBed } from '@angular/core/testing';

import { AportSegSocialInfo } from './aport-seg-social-info';

describe('AportSegSocialInfo', () => {
  let component: AportSegSocialInfo;
  let fixture: ComponentFixture<AportSegSocialInfo>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [AportSegSocialInfo]
    })
    .compileComponents();

    fixture = TestBed.createComponent(AportSegSocialInfo);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

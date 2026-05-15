import { ComponentFixture, TestBed } from '@angular/core/testing';

import { OpLiberadas } from './op-liberadas';

describe('OpLiberadas', () => {
  let component: OpLiberadas;
  let fixture: ComponentFixture<OpLiberadas>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [OpLiberadas]
    })
    .compileComponents();

    fixture = TestBed.createComponent(OpLiberadas);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

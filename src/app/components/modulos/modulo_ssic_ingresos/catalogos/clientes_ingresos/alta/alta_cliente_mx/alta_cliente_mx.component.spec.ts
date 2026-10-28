import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AltaClienteMxComponent } from './alta_cliente_mx.component';

describe('AltaClienteMxComponent', () => {
  let component: AltaClienteMxComponent;
  let fixture: ComponentFixture<AltaClienteMxComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AltaClienteMxComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(AltaClienteMxComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

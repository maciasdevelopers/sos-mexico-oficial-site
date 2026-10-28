import { ComponentFixture, TestBed } from '@angular/core/testing';
import { AltaClienteExtComponent } from './alta_cliente_ext.component';

describe('AltaClienteExtComponent', () => {
  let component: AltaClienteExtComponent;
  let fixture: ComponentFixture<AltaClienteExtComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ AltaClienteExtComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(AltaClienteExtComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

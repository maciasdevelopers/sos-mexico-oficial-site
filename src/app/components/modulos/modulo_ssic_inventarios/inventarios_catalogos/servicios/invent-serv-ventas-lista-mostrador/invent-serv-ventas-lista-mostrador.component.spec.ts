import { ComponentFixture, TestBed } from '@angular/core/testing';

import { InventServVentasMostradorListaComponent } from './invent-serv-ventas-lista-mostrador.component';

describe('InventServVentasMostradorListaComponent', () => {
  let component: InventServVentasMostradorListaComponent;
  let fixture: ComponentFixture<InventServVentasMostradorListaComponent>;

  beforeEach(async () => {
    await TestBed.configureTestingModule({
      declarations: [ InventServVentasMostradorListaComponent ]
    })
    .compileComponents();
  });

  beforeEach(() => {
    fixture = TestBed.createComponent(InventServVentasMostradorListaComponent);
    component = fixture.componentInstance;
    fixture.detectChanges();
  });

  it('should create', () => {
    expect(component).toBeTruthy();
  });
});

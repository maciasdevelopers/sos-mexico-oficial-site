import { servicioAngularModelo } from './servicioAngularModelo';

export class servicioVentasAngularModelo extends servicioAngularModelo {
    public clasificacion: string = '';
    public genero: string = '';
    public cliente: any[] = [];
    public precio_aplicable: number = 0;
    public moneda_codigo: string = '';
    public moneda_homologada: string = '';
    public impuestos: any[] = [];

    constructor(init?: Partial<servicioVentasAngularModelo>) {
        super(init);
        if (init) {
            Object.assign(this, init);
        }
    }
}

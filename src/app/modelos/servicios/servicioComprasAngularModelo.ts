import { servicioAngularModelo } from './servicioAngularModelo';

export class servicioComprasAngularModelo extends servicioAngularModelo {
    public clasificacion: string = '';
    public genero: string = '';
    public proveedor: any[] = [];
    public cuenta_contable: string = '';
    public observaciones: string = '';

    constructor(init?: Partial<servicioComprasAngularModelo>) {
        super(init);
        if (init) {
            Object.assign(this, init);
        }
    }
}

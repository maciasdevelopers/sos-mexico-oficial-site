export class servicioAngularModelo {
    public concepto: string = '';
    public fechaAlta: string = '';
    public clave_sat: string = '';
    public unidad_medida_clave: string = '';
    public unidad_medida_homologada: string = '';

    constructor(init?: Partial<servicioAngularModelo>) {
        if (init) {
            Object.assign(this, init);
        }
    }
}

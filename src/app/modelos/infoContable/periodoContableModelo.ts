export class periodoContableModelo{
  constructor(
    public ejercicio:string,
    public mes:string,
    public modulo:string,
    public tipoPeriodo:string,
    public subperiodo:string,
    public periodo_fecha_inicio:string,
    public periodo_fecha_fin:string,
    public fecha_estimada_cierre:string,
    public observaciones:string
  ){}
}
export class sessionModelo{
  constructor(
    public codigo_acceso: string,
    public contrasena: string,
    public token_device: string,
    public email: string,
  ){}
}
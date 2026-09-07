import { Component } from '@angular/core';
import { EmpleadosService } from '../../../../../servicios/ssic/empleados.service';
import { ServEncryptService } from '../../../../../servicios/ssic/serv-encrypt.service';
import { ValidatorServService } from '../../../../../servicios/validator-serv.service';
import { EmpresasServService } from '../../../../../servicios/ssic/empresas-serv.service';
import { TranslateService } from '@ngx-translate/core';
import { UsuariosService } from '../../../../../servicios/serv_user.service';

@Component({
  selector: 'config_gral_usuario_registro',
  standalone: false,
  templateUrl: './registro-usuarios.html',
  styleUrl: './registro-usuarios.css'
})
export class RegistroUsuarios {
  public new_user_paterno: string = "";
  public new_user_materno: string = "";
  public new_user_nombres: string = "";
  public new_user_email: string = "";

  constructor(
    private trab_serv: EmpleadosService,
    private encryptor: ServEncryptService,
    public validator: ValidatorServService,
    public emp_serv: EmpresasServService,
    private translate: TranslateService,
    private users:UsuariosService
  ) { }

  paternoUser(event:any) {
    //return this.new_user_paterno != '' && this.validator.strFilter(this.new_user_paterno) && this.new_user_paterno.length >= 4;
    let validacion = event.value != '' && this.validator.filtroAlfaNumerico(event.value) && event.value.length >= 4;
    this.new_user_paterno = validacion ? event.value : '';
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
  }

  maternoUser(event:any) {
    //return this.new_user_materno != '' && this.validator.strFilter(this.new_user_materno) && this.new_user_materno.length >= 4;
    let validacion = event.value != '' && this.validator.strFilter(event.value) && event.value.length >= 4;
    this.new_user_materno = validacion ? event.value : '';
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
  }

  nombresUser(event:any) {
    //return this.new_user_nombres != '' && this.validator.strFilter(this.new_user_nombres) && this.new_user_nombres.length >= 3;
    let validacion = event.value != '' && this.validator.strFilter(event.value) && event.value.length >= 3;
    this.new_user_nombres = validacion ? event.value : '';
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
  }

  mailUser(event:any) {
    //return this.new_user_email != '' && this.validator.filtroCorreo(this.new_user_email) == true;
    let validacion = event.value != '' && this.validator.filtroCorreo(event.value);
    this.new_user_email = validacion ? event.value : '';
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
  }
}
 
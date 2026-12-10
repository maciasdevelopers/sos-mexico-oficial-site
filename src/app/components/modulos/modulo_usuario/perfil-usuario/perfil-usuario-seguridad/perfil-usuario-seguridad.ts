import { Component, OnInit } from '@angular/core';
import { ValidatorServService } from '../../../../../servicios/validator-serv.service';
import { ServEncryptService } from '../../../../../servicios/ssic/serv-encrypt.service';
import { SentinelArkManager } from '../../../../../servicios/sentinel-ark-manager';
import { TranslateService } from '@ngx-translate/core';
import { ConfirmationService, MessageService } from 'primeng/api';
import { passwordsAngularModelo } from '../../../../../modelos/passwordsAngularModelo';
declare var zxcvbn: any;

@Component({
  selector: 'app-perfil-usuario-seguridad',
  standalone: false,
  templateUrl: './perfil-usuario-seguridad.html',
  styleUrls: [
    '../../../../../styles/navegador.css',
    '../../../../../styles/landing.css',
    '../../../../../styles/input_group.css',
    '../../../../../styles/login.css',
    '../../../../../styles/images.css',
    '../../../../../styles/field_header.css',
    '../../../../../styles/buttons.css',
    '../../../../../styles/loading.css',
    '../../../../../styles/collection.css',
    '../../../../../styles/collapsible.css',
    '../../../../../styles/passValidate.css',
    '../../../../../styles/parallax.css',
    '../../../../../styles/modals.css',
    './perfil-usuario-seguridad.css',
  ],
  providers: [ConfirmationService]
})
export class PerfilUsuarioSeguridad implements OnInit{
  public contras: passwordsAngularModelo;
  public visor_current_pass_active: boolean = false;
  public visor_new_pass_active: boolean = false;
  public visor_confirm_pass_active: boolean = false;

  public mayusLogin: boolean = false;
  public numberLogin: boolean = false;
  public symbolLogin: boolean = false;

  public mayusPrimera: boolean = false;
  public minusPrimera: boolean = false;
  public numberPrimera: boolean = false;
  public symbolPrimera: boolean = false;
  public strengthClassPrimera: string = 'strengthPrimera password-strength';
  public mayusConfirmacion: boolean = false;
  public minusConfirmacion: boolean = false;
  public numberConfirmacion: boolean = false;
  public symbolConfirmacion: boolean = false;
  public strengthClassConfirmacion: string = 'strengthConfirmacion password-strength';

  public eqpass: boolean = true;
  public btnModalActPass: boolean = false;
  public popUpAccept: string = "";
  public popUpReject: string = "";

  constructor(
    private validator: ValidatorServService,
    private encryptor: ServEncryptService,
    private sentinela: SentinelArkManager,
    //private routerr: Router,
    private translate: TranslateService,
    private primeAlerts: MessageService,
    private confirmationService: ConfirmationService,
    //private relInterna: ComunicacionInternaService,
    //private mensajes: NotificacionesService
  ) {
    this.contras = new passwordsAngularModelo('', '', '');
    //this.contras = new passwordsAngularModelo('', '', '');
  }

  ngOnInit(): void {
    
  }

  viewPassword(input: any) {
    var password_input: any = document.getElementById(input);
    let type_input = password_input.type;
    if (type_input == "password") {
      password_input.type = "text";
    } else {
      password_input.type = "password";
    }
  }

  validaCurrentPasswordReset(event: any) {
    this.visor_current_pass_active = true;
    this.mayusLogin = this.validator.filterPasswordMayus(event.value[0]) ? true : false;
    this.numberLogin = this.validator.filterPasswordNumber(event.value.trim()) ? true : false;
    this.symbolLogin = this.validator.filterPasswordSymbol(event.value) ? true : false;

    const validacion = event.value != '' && this.mayusLogin && this.numberLogin && this.symbolLogin && this.validator.filterPassword(event.value) && event.value.length >= 8;
    this.contras.currentPassword = validacion ? event.value : "";
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);

    if (event.value == '') {
      this.visor_current_pass_active = false;
      this.mayusLogin = false;
      this.numberLogin = false;
      this.symbolLogin = false;
    }
  }

  //resetear Contraseña
  pIgualesveirf() {
    var newPasswordSSIC = document.getElementById("newPasswordSSIC");
    var confirmPasswordSSIC = document.getElementById("confirmPasswordSSIC");
    var paaeqpassword: any = document.getElementById("eqpassword");
    const pass_no_empty = this.contras.newPassword != '' && this.contras.confirmPassword != '';
    this.btnModalActPass = false;
    this.eqpass = false;
    paaeqpassword.innerHTML = "✖ Contraseñas diferentes";

    if (!pass_no_empty) {
      if (this.contras.newPassword == '') this.validator.errorInputRow(newPasswordSSIC);
      if (this.contras.confirmPassword == '') this.validator.errorInputRow(confirmPasswordSSIC);
      return;
    }

    const pass_primera = this.mayusPrimera && this.minusPrimera && this.numberPrimera && this.symbolPrimera;
    const pass_confirm = this.mayusConfirmacion && this.minusConfirmacion && this.numberConfirmacion && this.symbolConfirmacion;

    if (this.contras.newPassword == this.contras.confirmPassword && pass_primera && pass_confirm) {
      this.eqpass = true;
      paaeqpassword.innerHTML = "✔ Contraseñas iguales";
      this.btnModalActPass = true;
    }
  }

  keyupPrimerClave(event: any) {
    this.visor_new_pass_active = true;
    const pdwVal = event.value;
    let result: any = zxcvbn(pdwVal);//new zxcvbn(pdwVal);
    this.strengthClassPrimera = 'strengthPrimera password-strength strength-' + result.score;
    this.mayusPrimera = this.validator.filterPasswordMayus(pdwVal[0]) ? true : false;
    this.minusPrimera = this.validator.filterPasswordMinus(pdwVal) ? true : false;
    this.numberPrimera = this.validator.filterPasswordNumber(pdwVal);
    this.symbolPrimera = this.validator.filterPasswordSymbol(pdwVal);
    const OKParams = this.mayusPrimera && this.minusPrimera && this.numberPrimera && this.symbolPrimera;
    const validacion = pdwVal != '' && this.validator.filterPassword(pdwVal) && pdwVal.length >= 8 && result.score > 2 && OKParams;
    this.contras.newPassword = validacion ? pdwVal : '';
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
    this.pIgualesveirf();
  }

  keyupClaveConfirmacion(event: any) {
    this.visor_confirm_pass_active = true;
    const pdwVal = event.value;
    let result: any = zxcvbn(pdwVal);//new zxcvbn(pdwVal);
    this.strengthClassConfirmacion = 'strengthConfirmacion password-strength strength-' + result.score;
    this.mayusConfirmacion = this.validator.filterPasswordMayus(pdwVal[0]) ? true : false;
    this.minusConfirmacion = this.validator.filterPasswordMinus(pdwVal) ? true : false;
    this.numberConfirmacion = this.validator.filterPasswordNumber(pdwVal);
    this.symbolConfirmacion = this.validator.filterPasswordSymbol(pdwVal);

    const OKParams = this.mayusConfirmacion && this.minusConfirmacion && this.numberConfirmacion && this.symbolConfirmacion;
    const validacion = pdwVal != '' && this.validator.filterPassword(pdwVal) && pdwVal.length >= 8 && result.score > 2 && OKParams;
    this.contras.confirmPassword = validacion ? pdwVal : '';
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
    this.pIgualesveirf();
  }

  resetPassWordYa(event: Event) {
    this.popUpAccept = this.translate.instant("swal_yes_update");
    this.popUpReject = this.translate.instant("swal_cancel");
    this.confirmationService.confirm({
      target: event.currentTarget as EventTarget,
      message: this.translate.instant("swal_update"),
      icon: 'pi pi-exclamation-triangle',
      rejectButtonProps: {
        label: 'Cancel',
        severity: 'secondary',
        outlined: true
      },
      acceptButtonProps: { label: 'Save' },
      accept: () => {
        this.sentinela.resetPasswordUserProfile(this.contras.currentPassword, this.contras.newPassword, this.contras.confirmPassword).subscribe(
          response => {
            let translate_response = this.translate.instant(response.message);
            if (response.status == 'success') {
              this.primeAlerts.add({ severity: 'success', summary: 'SOS-México informa: ', detail: translate_response });
              //this.process_reset_pass = "zero";
            }
            if (response.status == 'error') {
              this.primeAlerts.add({ severity: 'error', summary: 'SOS-México informa: ', detail: translate_response });
            }
          },
          error => {
            //console.log(error);
          }
        );
      }
    });
  }
}

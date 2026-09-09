import { Component } from '@angular/core';
import { EmpleadosService } from '../../../../../servicios/ssic/empleados.service';
import { ServEncryptService } from '../../../../../servicios/ssic/serv-encrypt.service';
import { ValidatorServService } from '../../../../../servicios/validator-serv.service';
import { EmpresasServService } from '../../../../../servicios/ssic/empresas-serv.service';
import { TranslateService } from '@ngx-translate/core';
import { UsuariosService } from '../../../../../servicios/serv_user.service';
import Swal from 'sweetalert2';
import emailjs from '@emailjs/browser';

@Component({
  selector: 'config_gral_usuario_registro',
  standalone: false,
  templateUrl: './registro-usuarios.html',
  styleUrls: [
    '../../../../../styles/explain.css',
    '../../../../../styles/input_group.css',
    '../../../../../styles/file_input.css',
    '../../../../../styles/loading.css',
    '../../../../../styles/navegador.css',
    '../../../../../styles/listas_ps.css',
    '../../../../../styles/datatable.css',
    '../../../../../styles/dropdown.css',
    '../../../../../styles/tabs.css',
    '../../../../../styles/buttons.css',
    '../../../../../styles/modals.css',
    '../../../../../styles/cabecera.css',
    '../../../../../styles/cards.css',
    '../../../../../styles/clientes.css',
    '../../../../../styles/collapsible.css',
    '../../../../../styles/row.css',
    '../../../../../styles/encabezados.css',
    '../../../../../styles/buscador.css',
    '../../../../../styles/radioButtons.css',
    '../../../../../styles/paginador.css',
    '../../../../../styles/landing.css',
    '../../../../../styles/colores.css',
    '../../../../../styles/switches.css',
    '../../../../../styles/explain.css',
    '../../tec_info.css',
    './registro-usuarios.css',
  ]
})
export class RegistroUsuarios {
  catalogo_general_empresas: any = [];
  public new_user_nombre_completo: string = "";
  public new_user_jerarquia:string="";
  public new_user_email: string = "";
  public new_user_empresas_vinculadas: any = [];

  public jerarquias_usuario: any = [
    { clave: 'Usuario Single (Operador)', valor: 'SGL1' },
    { clave: 'Usuario Senior (Supervisor) que puede hacer validaciones más fuertes', valor: 'SNR2' },
    { clave: 'Usuario Master (Administrador) usuario administrador de las empresas vinculadas al usuario onwer', valor: 'MADM' },
    { clave: 'Usuario Owner (Dueño de empresa)', valor: 'ONWR' },
    { clave: 'Usuario RootAdmin (Administrador general de todo el sistema)', valor: 'RADM' }
  ];

  constructor(
    private trab_serv: EmpleadosService,
    private encryptor: ServEncryptService,
    public validator: ValidatorServService,
    public emp_serv: EmpresasServService,
    private translate: TranslateService,
    private users:UsuariosService
  ) { }

  ngOnInit(): void {
    this.listando_catalogo_general_emp();
    //this.catalogoAreasEmp();
    //this.listando_catalogo_de_usuarios();
  }

  listando_catalogo_general_emp() {
    this.emp_serv.listaEmpresasAll().subscribe(
      response => {
        console.log(response);
        if (response.status == 'success') {
          this.catalogo_general_empresas = response.companies;
          console.log(this.catalogo_general_empresas);
        }
      }, error => { console.log(error); }
    );
  }

  nombreCompletoUser(event:any) {
    //return this.new_user_nombres != '' && this.validator.strFilter(this.new_user_nombres) && this.new_user_nombres.length >= 3;
    let validacion = event.value != '' && this.validator.strFilter(event.value) && event.value.length >= 3;
    this.new_user_nombre_completo = validacion ? event.value : '';
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
  }

  mailUser(event:any) {
    //return this.new_user_email != '' && this.validator.filtroCorreo(this.new_user_email) == true;
    let validacion = event.value != '' && this.validator.filtroCorreo(event.value);
    this.new_user_email = validacion ? event.value : '';
    validacion ? this.validator.correctoInputRow(event) : this.validator.errorInputRow(event);
  }

  jerarquiaUser(valor:string){
    var user_jerarquia = document.getElementById("user_jerarquia");
    let option = this.jerarquias_usuario.find((row:any) => row.valor === valor);
    const validacion = valor != '' && this.validator.filtroAlfaNumerico(valor) && typeof option !== 'undefined';
    this.new_user_jerarquia = validacion ? option.valor : '';
    validacion ? this.validator.correctoSelectBrowser(user_jerarquia) : this.validator.errorSelectBrowser(user_jerarquia);
  }

  get isEmpresasValid(): boolean {
    return this.new_user_empresas_vinculadas && this.new_user_empresas_vinculadas.length > 0;
  }

  get valida_registro_usuario(): Boolean {
    let nombres = this.new_user_nombre_completo != '' && this.validator.strFilter(this.new_user_nombre_completo) && this.new_user_nombre_completo.length >= 3;
    let email = this.new_user_email != '' && this.validator.filtroCorreo(this.new_user_email);
    let jerar = this.new_user_jerarquia != '' && this.validator.filtroAlfaNumerico(this.new_user_jerarquia);
    return nombres && email && jerar && this.isEmpresasValid;
  }

  private generarCodigoAccesoSeguro(length: number = 8): string {
    const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
    const array = new Uint32Array(length);
    crypto.getRandomValues(array);
    let result = '';
    for (let i = 0; i < length; i++) {
      result += chars.charAt(array[i] % chars.length);
    }
    return result;
  }

  private generarPasswordSegura(length: number = 10): string {
    const uppers = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
    const lowers = 'abcdefghijkmnopqrstuvwxyz';
    const numbers = '23456789';
    const symbols = '.,#$%&/()=';

    const getRandomChar = (charset: string) => {
      const array = new Uint32Array(1);
      crypto.getRandomValues(array);
      return charset.charAt(array[0] % charset.length);
    };

    const passChars = [
      getRandomChar(uppers),
      getRandomChar(lowers),
      getRandomChar(numbers),
      getRandomChar(symbols),
    ];

    const allChars = uppers + lowers + numbers + symbols;
    const remainingLength = Math.max(length - passChars.length, 0);
    const array = new Uint32Array(remainingLength);
    crypto.getRandomValues(array);
    for (let i = 0; i < remainingLength; i++) {
      passChars.push(allChars.charAt(array[i] % allChars.length));
    }

    for (let i = passChars.length - 1; i > 0; i--) {
      const rand = new Uint32Array(1);
      crypto.getRandomValues(rand);
      const j = rand[0] % (i + 1);
      [passChars[i], passChars[j]] = [passChars[j], passChars[i]];
    }

    return passChars.join('');
  }

  registraUsuario() {
    Swal.fire({
      title: this.translate.instant("swal_attenc"),
      text: this.translate.instant("swal_insert"),
      icon: 'warning',
      confirmButtonColor: '#388E3C',
      confirmButtonText: this.translate.instant("swal_yes_insert"),
      showCancelButton: true,
      cancelButtonColor: '#D32F2F',
      cancelButtonText: this.translate.instant("swal_cancel"),
    }).then((result) => {
      if (result.isConfirmed) {
        Swal.fire({
          title: this.translate.instant("swal_attenc"),
          text: 'Procesando registro...',
          allowOutsideClick: false,
          didOpen: () => {
            Swal.showLoading();
          }
        });

        this.users.registrar_usuario_nuevo(
          this.new_user_nombre_completo,
          this.new_user_email,
          this.encryptor.santoEncryptCode(this.new_user_email),
          this.new_user_jerarquia,
          this.new_user_empresas_vinculadas
        ).subscribe({
          next: (regResponse) => {
            let translate_response = this.translate.instant(regResponse.message);
            if (regResponse.status === "success") {
              const token_user_new = regResponse.token_user_new;

              const primerDataCode = this.generarCodigoAccesoSeguro(8);
              const primerDataPass = this.generarPasswordSegura(10);

              const segundaDataCode = this.encryptor.santoEncryptCode(primerDataCode);
              const segundaDataPass = this.encryptor.santoEncryptPass(primerDataPass);

              this.users.generaPassCodeUser(segundaDataCode, segundaDataPass, token_user_new).subscribe({
                next: (credResponse) => {
                  if (credResponse.status === 'success') {
                    const parametros = {
                      from_name: 'SOPORTE SOS',
                      from_email: 'soporte@sos-mexico.com.mx',
                      to_name: this.new_user_nombre_completo + ' <' + this.new_user_email + '>',
                      to_email: this.new_user_email,
                      access_code: primerDataCode,
                      pass_code: primerDataPass,
                      link: 'https://sos-mexico.com.mx/clientes'
                    };

                    emailjs.send('service_dejznyj', 'template_v1nh0fl', parametros, 'H1Nl6vkZbsBm1MtNF')
                      .then((emailRes) => {
                        console.log("success emailjs", emailRes.status, emailRes.text);
                        Swal.fire({
                          position: "center",
                          icon: "success",
                          title: translate_response,
                          showConfirmButton: false,
                          timer: 3000
                        });
                        setTimeout(() => {
                          window.location.reload();
                        }, 3000);
                      })
                      .catch((emailErr) => {
                        console.log("falla emailjs", emailErr);
                        Swal.fire({
                          position: 'top-end',
                          icon: 'warning',
                          title: "Registro exitoso, pero ocurrió un error al enviar el correo con las credenciales: " + (emailErr.text || emailErr),
                          showConfirmButton: true
                        });
                      });
                  } else {
                    let credErrMessage = this.translate.instant(credResponse.message);
                    Swal.fire({
                      position: 'top-end',
                      icon: 'warning',
                      title: credErrMessage,
                      showConfirmButton: false,
                      timer: 3000
                    });
                  }
                },
                error: (credErr) => {
                  console.log("Error al generar credenciales", credErr);
                  Swal.fire({
                    position: 'top-end',
                    icon: 'error',
                    title: "Error al generar credenciales de acceso",
                    showConfirmButton: false,
                    timer: 3000
                  });
                }
              });
            } else {
              Swal.fire({
                position: "top-end",
                icon: "warning",
                title: translate_response,
                showConfirmButton: false,
                timer: 3000
              });
            }
          },
          error: (regErr) => {
            console.log("Error al registrar usuario", regErr);
            Swal.fire({
              position: "top-end",
              icon: "error",
              title: "Error al registrar usuario",
              showConfirmButton: false,
              timer: 3000
            });
          }
        });
      }
    });
  }
}
 
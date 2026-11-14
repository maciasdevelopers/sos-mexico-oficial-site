import { Injectable } from '@angular/core';

const LOGIN_ACCESS_CODE_REGEX = /^[A-Za-zƒŠŒŽšœžŸÀÁÂÃÄÅÆÇÈÉÊËÌÍÎÏÐÑÒÓÔÕÖØÙÚÛÜÝÞßàáâãäåæçèéêëìíîïðñòóôõöøùúûüýþÿ0-9]*$/;
const LOGIN_EMAIL_REGEX = /^(([^<>()[\]\.,;:\s@\"]+(\.[^<>()[\]\.,;:\s@\"]+)*)|(\".+\"))@(([^<>()[\]\.,;:\s@\"]+\.)+[^<>()[\]\.,;:\s@\"]{2,})$/i;
const LOGIN_PASS_MAYUS = /^[A-Z]*$/;
const LOGIN_PASS_MINUS = /[a-z]/;
const LOGIN_PASS_NUMBER = /\d/;
const LOGIN_PASS_SYMBOL = /(?=.*[\!@#$%^&*()\\[\]{}\-_+=|:;"'<>,./?])/;

@Injectable({
  providedIn: 'root'
})
export class ValidationService {
  
  strFilter(valor:any){
    if (/^[A-Za-zƒŠŒŽšœžŸÀÁÂÃÄÅÆÇÈÉÊËÌÍÎÏÐÑÒÓÔÕÖØÙÚÛÜÝÞßàáâãäåæçèé êëìíîïðñòóôõöøùúûüýþÿ0-9.,:-]*$/.test(valor) &&
      !(valor.includes('  ') || valor.includes('   ') || valor.includes('    ') || valor.includes('    '))) {
      return true;
    } else {
      return false;
    }
  }

  filtroCorreo(valor:any){
    if (/^(([^<>()[\]\.,;:\s@\"]+(\.[^<>()[\]\.,;:\s@\"]+)*)|(\".+\"))@(([^<>()[\]\.,;:\s@\"]+\.)+[^<>()[\]\.,;:\s@\"]{2,})$/i.test(valor)) {
      return true;
    } else {
      return false;
    }
  }
  
  filtroAlfaNumerico(valor:any){
    if (/^[-'"0-9A-Za-zƒŠŒŽšœžŸÀÁÂÃÄÅÆÇÈÉÊËÌÍÎÏÐÑÒÓÔÕÖØÙÚÛÜÝÞßàáâãäåæçèé êëìíîïðñòóôõöøùúûüýþÿ.,;:()/#%&$¡!¨*]*$/.test(valor) &&
      !(valor.includes('  ') || valor.includes('   ') || valor.includes('    ') || valor.includes('    '))) {
      return true;
    } else {
      return false;
    }
  }

  input_valido(input:HTMLElement){
    input.classList.remove("error");
    input.classList.add("correcto");
  };

  input_invalido(input:HTMLElement){
    input.classList.remove("correcto");
    input.classList.add("error");
  };

    correctoSelectBrowser(valor:any){
      $(valor).removeClass("error");
      $(valor).addClass("correcto");
    };

    errorSelectBrowser(valor:any){
      $(valor).removeClass("correcto");
      $(valor).addClass("error");
    };

  filtroCredencialesCodAccess(credencial: string | number | null | undefined): boolean{
    if (credencial === null || credencial === undefined || credencial === '') {
      return false;
    }
    const inputStr = String(credencial).trim();
    const len = inputStr.length;
    const isCode = LOGIN_ACCESS_CODE_REGEX.test(inputStr) && len >= 8 && len <= 9;
    const isEmail = LOGIN_EMAIL_REGEX.test(inputStr);
    return isCode || isEmail;
  }

  filtroCredencialesPassword(credencial: string){
    const first_letter = credencial[0];
    const existMayus = LOGIN_PASS_MAYUS.test(first_letter);
    const existMinus = LOGIN_PASS_MINUS.test(credencial);

    const cadena_numeric = String(credencial).trim();
    const existNumber = LOGIN_PASS_NUMBER.test(cadena_numeric);
    const existSymbol = LOGIN_PASS_SYMBOL.test(credencial);

    return existMayus && existMinus && existNumber && existSymbol;
  }

  filterPasswordMinus(valor:any){
    if (/[a-z]/.test(valor)) {
      return true;
    } else {
      return false;
    }
  }

  filterPasswordNumber(valor:any){
    return /\d/.test(valor);///^[0-9-]*$/.test(valor)
  }

  filterPasswordSymbol(valor:any){
    return /(?=.*[\!@#$%^&*()\\[\]{}\-_+=|:;"'<>,./?])/.test(valor);
  }

  filterPassword(valor:any){
    if (/(?=(.*[0-9]))(?=.*[\!@#$%^&*()\\[\]{}\-_+=|:;"'<>,./?])(?=.*[a-z])(?=(.*[A-Za-z]))(?=(.*)).{8,}/.test(valor)) {
      return true;
    } else {
      return false;
    }
  }
}

import { Injectable } from '@angular/core';
import { Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ValidatorServService {

  constructor() { }

  /*let media = window.matchMedia("(max-width: 400px)");
  let strFilterPass = /^[A-Za-zƒŠŒŽšœžŸÀÁÂÃÄÅÆÇÈÉÊËÌÍÎÏÐÑÒÓÔÕÖØÙÚÛÜÝÞßàáâãäåæçèéêëìíîïðñòóôõöøùúûüýþÿ0-9,;.:-_/*+]*$/;
  let filtroRfc = /^[A-Za-z0-9]*$/; 
  let filtroUrl = /(ftp|http|https):\/\/(\w+:{0,1}\w*@)?(\S+)(:[0-9]+)?(\/|\/([\w#!:.?+=&%@!\-\/]))?/; 
  let strFilter = /^[A-Za-zƒŠŒŽšœžŸÀÁÂÃÄÅÆÇÈÉÊËÌÍÎÏÐÑÒÓÔÕÖØÙÚÛÜÝÞßàáâãäåæçèé êëìíîïðñòóôõöøùúûüýþÿ0-9.,:-]*$/;
  let filtroClave = /^[A-Za-z0-9ƒŠŒŽšœžŸÀÁÂÃÄÅÆÇÈÉÊËÌÍÎÏÐÑÒÓÔÕÖØÙÚÛÜÝÞßàáâãäåæçèéêëìíîïðñòóôõöøùúûüýþÿ-]*$/;
  let filtroLetras = /^[A-Za-zƒŠŒŽšœžŸÀÁÂÃÄÅÆÇÈÉÊËÌÍÎÏÐÑÒÓÔÕÖØÙÚÛÜÝÞßàáâãäåæçèé êëìíîïðñòóôõöøùúûüýþÿ.,;:()]*$/;
  let filtroDom = /^[A-Za-z0-9ƒŠŒŽšœžŸÀÁÂÃÄÅÆÇÈÉÊËÌÍÎÏÐÑÒÓÔÕÖØÙÚÛÜÝÞßàáâãäåæçèé êëìíîïðñòóôõöøùúûüýþÿ.,;:-]*$/; 
  let filtroDomNum = /^[A-Za-z0-9 .,-/]*$/; 
  let correoRegex = /^(([^<>()[\]\.,;:\s@\"]+(\.[^<>()[\]\.,;:\s@\"]+)*)|(\".+\"))@(([^<>()[\]\.,;:\s@\"]+\.)+[^<>()[\]\.,;:\s@\"]{2,})$/i;
  let filtroFecha = /^\d{1,2}\-\d{1,2}\-\d{2,4}$/;
  let filtroCosto  = /^[0-9.,$]*$/;
  let filtroNum = /^[0-9]*$/;
  let filtroPorc= /^[0-9.%]*$/;
  let filtroClasificacion = /^[0-9-]*$/;*/

  filtroletras(valor:any){
    if (/^[A-Za-zƒŠŒŽšœžŸÀÁÂÃÄÅÆÇÈÉÊËÌÍÎÏÐÑÒÓÔÕÖØÙÚÛÜÝÞßàáâãäåæçèé êëìíîïðñòóôõöøùúûüýþÿ.,;:()]*$/.test(valor)) {
      return true; 
    } else {
      return false;
    }
  }

  filtroNum(valor:any){
    if (/^[0-9.,$]*$/.test(valor)) {
      console.log("Cotsp true");
      return true; 
    } else {
      console.log("Cotsp false");
      return false;
    }
  }

  filtroCosto(valor:any){
    if (/^[0-9.,$]*$/.test(valor)) {
      console.log("Cotsp true");
      return true; 
    } else {
      console.log("Cotsp false");
      return false;
    }
  }

  filtroCuenta(valor:any){
    if (/^[0-9-]*$/.test(valor)) {
      console.log("Cotsp true");
      return true; 
    } else {
      console.log("Cotsp false");
      return false;
    }
  }

  //input
    borraInputRow(valor:any){
      valor.classList.remove("error");
      valor.classList.remove("correcto");
      valor.value = '';
    };

    addlblDisabled(input:any){
      var label = $(input).parent(".input-field").find("label");
      label.addClass("disabled");
    }

    quitalblDisabled(input:any){
      var label = $(input).parent(".input-field").find("label");
      label.removeClass("disabled");
    }

    correctoInput(valor:any,mensaje:any){
      var divParent = valor.parentElement;
      var correctlbl = divParent.querySelector('label');
      correctlbl.className = "activeInput";
      correctlbl.innerText = mensaje;
    };

    correctoInputMail(valor:any){
        var divParent = valor.parentElement;
        var errorlbl = divParent.querySelector('label');
        errorlbl.className = "activeInput correcto";
    };

    errorInput(valor:any,mensaje:any){
      var divParent = valor.parentElement;
      var errorlbl = divParent.querySelector('label');
      errorlbl.className = "activeInput errorlabel";
      errorlbl.innerText = mensaje;
    };

    correctoInputRow(valor:any){
      valor.classList.remove("error");
      valor.classList.add("correcto");
    };

    errorInputRow(valor:any){
      valor.classList.remove("correcto");
      valor.classList.add("error");
    };

//select
    errorSelect(valor:any,mensaje:any){
      var divParent = valor.parentElement.parentElement;
      var errorlbl = divParent.querySelector('label');
      errorlbl.className = "activeSelect errorlabel";
      errorlbl.innerText = mensaje;
    };

    correctoSelect(valor:any,mensaje:any){
      var divParent = valor.parentElement.parentElement;
      var correctlbl = divParent.querySelector('label');
      correctlbl.className = "activeSelect";
      correctlbl.innerText = mensaje;
    };

    addlblDisabledSelect(input:any){
        var label = $(input).parents(".input-field").find("label");
        label.addClass("disabled");
    }

    quitalblDisabledSelect(input:any){
        var label = $(input).parents(".input-field").find("label");
        label.removeClass("disabled");
    }

//validaciones numericas
    soloNumeros(e:any){
        var key = e.charCode;
        console.log(key);
        return key >= 48 && key <= 57;
    };


}

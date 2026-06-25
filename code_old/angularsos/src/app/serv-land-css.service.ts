import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root'
})
export class ServLandCSSService {

  constructor() { }

  cargaArchCss(archivos:string[]){
		for (let cssArch of archivos) {
			let lkin = document.createElement("link");
			lkin.rel="stylesheet"; 
			lkin.href = "./assets/css/"+cssArch+".css";
			let head = document.getElementById("headIndex");
			head?.appendChild(lkin);
		}
	}

}

import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders } from '@angular/common/http';
import { Observable, throwError } from 'rxjs';
import { catchError } from 'rxjs/operators';
import { global } from '../../configuracion/global_ssic';
import axios from 'axios';

@Injectable({
  providedIn: 'root'
})
export class OpenaiService {
  private apiUrl = 'http://tu-backend.com/api/chat'; // URL de la API de OpenAI
  private apiKey = 'sk-soschat-l6qWQCPi2cPUxKexpuIoT3BlbkFJekU409fGC5weyDlB1yuc'; // Reemplaza con tu API key

  public url: string;
  httpOptions = {
    Headers: new HttpHeaders({
      'Content-Type': 'application/json'
    })
  }

  constructor(private _httpClient: HttpClient) {
    this.url = global.urlApi;
  }

  /*async respuestaChatGPT(prompt:string):Promise<string>{
    //console.log(prompt);
    try {
      const response = await axios.post(this.apiUrl, {
        model: 'gpt-3.5-turbo-16k',
        messages: [{ role: 'user', content: prompt }],
        max_tokens: 16000 // Ajuste de tokens según tus necesidades
      }, {
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json'
        }
      });

      const message = response.data.choices[0].message.content;
      return message;
    } catch (error) {
      console.error('Error al obtener la respuesta de OpenAI:', error);
      throw error;
    }
  }*/

  respuestaChatGPT(prompt:string): Observable<any>{
    //console.log(prompt);
    return this._httpClient.post<string>(this.apiUrl, { prompt });
  } 

  private sleep(ms: number) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

}

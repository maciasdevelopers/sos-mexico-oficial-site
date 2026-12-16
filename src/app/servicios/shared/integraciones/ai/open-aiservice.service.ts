import { Injectable } from '@angular/core';
import axios from 'axios';
import { HttpClient } from '@angular/common/http';

@Injectable({
  providedIn: 'root'
})
export class OpenAIService {
  private apiUrl = 'https://api.openai.com/v1/completions';
  //private apiKey = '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';
  //private apiKey = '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';
  private apiKey = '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';

  constructor(private http: HttpClient) {}

  private async requestOpenAI(endpoint: string, data: any) {
    try {
      const response = await axios.post(`https://api.openai.com/v1/${endpoint}`, data, {
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Content-Type': 'application/json'
        }
      });
      return response.data;
    } catch (error) {
      console.error('Error en OpenAI:', error);
      throw error;
    }
  }

  // GPT-3.5: Generar texto
  async generateText(prompt: string, model = 'gpt-3.5-turbo') {
    return this.requestOpenAI('chat/completions', {
      model,
      messages: [{ role: 'user', content: prompt }],
    });
  }

  getRespuestas(texto:string){
    const cuerpo = {
      model:'text-davinci-003',
      prompt:`Dame recomendaciones sobre ${texto}`,
      max_tokens:100,
    };
    const headers = {Authorization : `Bearer ${this.apiKey}`};
    return this.http.post(this.apiUrl,cuerpo,{headers});
  }

  // Whisper: Transcripción de audio
  async transcribeAudio(audioFile: File) {
    const formData = new FormData();
    formData.append('file', audioFile);
    formData.append('model', 'whisper-1');

    try {
      const response = await axios.post('https://api.openai.com/v1/audio/transcriptions', formData, {
        headers: {
          'Authorization': `Bearer ${this.apiKey}`,
          'Content-Type': 'multipart/form-data'
        }
      });
      return response.data;
    } catch (error) {
      console.error('Error en Whisper:', error);
      throw error;
    }
  }

  // DALL·E: Generación de imágenes
  async generateImage(prompt: string, size = '1024x1024') {
    return this.requestOpenAI('images/generations', {
      model: 'dall-e-3',
      prompt,
      n: 1,
      size
    });
  }
}

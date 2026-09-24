import { Component, signal } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';

@Component({
  selector: 'app-root',
  templateUrl: './app.html',
  standalone: false,
  styleUrl: './app.css'
})
export class App {
  protected readonly title = signal('soporte_sos');

  constructor(
    private translate:TranslateService
  ){
    this.translate.setDefaultLang('en');
    //this.translate.use(this.sessionContext.lenguaje);
  }
}

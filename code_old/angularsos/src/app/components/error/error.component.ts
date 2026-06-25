import { Component, OnInit } from '@angular/core';

@Component({
  selector: 'app-error',
  templateUrl: './error.component.html',
  styleUrls: ['./error.component.css']
})
export class ErrorComponent implements OnInit {
  public page_error: string;
  constructor() {
    this.page_error ='Error'; 
   }

  ngOnInit(): void {
  }

}

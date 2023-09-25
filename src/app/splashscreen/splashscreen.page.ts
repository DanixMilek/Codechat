import { Component, OnInit } from '@angular/core';
import { Router } from '@angular/router';

@Component({
  selector: 'app-splashscreen',
  templateUrl: './splashscreen.page.html',
  styleUrls: ['./splashscreen.page.scss'],
})
export class SplashscreenPage implements OnInit {
  windowWidth!: string;
  showSplash: boolean = true;

  constructor(public router:Router) {
    setTimeout(()=>{
      this.router.navigateByUrl('login')},3000);
   }

  ngOnInit(){
  }

}

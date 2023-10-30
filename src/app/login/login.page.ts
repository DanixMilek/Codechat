import { Component, ElementRef, ViewChild } from '@angular/core';
import { Router } from '@angular/router';
import { AnimationController } from '@ionic/angular';
import { error } from 'console';
import { AuthService } from 'src/app/auth.service'; // Asume que tienes un servicio de autenticación creado en una carpeta 'services'

@Component({
  selector: 'app-login',
  templateUrl: './login.page.html',
  styleUrls: ['./login.page.scss'],
})
export class LoginPage {
  isAlertOpen = false;
  public alertButtons = ['Confirmar'];

  @ViewChild("SC", { read: ElementRef, static: true })
  SC!: ElementRef;
  @ViewChild("SO", { read: ElementRef, static: true })
  SO!: ElementRef;
  @ViewChild("SD", { read: ElementRef, static: true })
  SD!: ElementRef;
  @ViewChild("SE", { read: ElementRef, static: true })
  SE!: ElementRef;
  @ViewChild("SC2", { read: ElementRef, static: true })
  SC2!: ElementRef;
  @ViewChild("SH", { read: ElementRef, static: true })
  SH!: ElementRef;
  @ViewChild("SA", { read: ElementRef, static: true })
  SA!: ElementRef;
  @ViewChild("ST", { read: ElementRef, static: true })
  ST!: ElementRef;
  @ViewChild("iconTitle", { read: ElementRef, static: true })
  iconTitle!: ElementRef;
  @ViewChild("stick", { read: ElementRef, static: true })
  stick!: ElementRef;

  email: string = '';
  password: string = '';
  error: string = '';

  constructor(
    private authService: AuthService,
    private router: Router,
    private animationCtrl: AnimationController
  ) { }

  async ngAfterViewInit(){
    // ANIMATION INFADE
    const animCin = this.animationCtrl.create()
    .addElement(this.SC.nativeElement)
    .duration(300)
    .easing('step-start')
    .fromTo('color', "#383838" ,"#ffffff");

    const animOin = this.animationCtrl.create()
    .addElement(this.SO.nativeElement)
    .duration(300)
    .easing('step-start')
    .fromTo('color', "#383838" ,"#ffffff");

    const animDin = this.animationCtrl.create()
    .addElement(this.SD.nativeElement)
    .duration(300)
    .easing('step-start')
    .fromTo('color', "#383838" ,"#ffffff");

    const animEin = this.animationCtrl.create()
    .addElement(this.SE.nativeElement)
    .duration(300)
    .easing('step-start')
    .fromTo('color', "#383838" ,"#ffffff");

    const animC2in = this.animationCtrl.create()
    .addElement(this.SC2.nativeElement)
    .duration(300)
    .easing('step-start')
    .fromTo('color', "#383838" ,"#ffffff");
    
    const animHin = this.animationCtrl.create()
    .addElement(this.SH.nativeElement)
    .duration(300)
    .easing('step-start')
    .fromTo('color', "#383838" ,"#ffffff");
    
    const animAin = this.animationCtrl.create()
    .addElement(this.SA.nativeElement)
    .duration(300)
    .easing('step-start')
    .fromTo('color', "#383838" ,"#ffffff");

    const animTin = this.animationCtrl.create()
    .addElement(this.ST.nativeElement)
    .duration(300)
    .easing('step-start')
    .fromTo('color', "#383838" ,"#ffffff");

    // ANIMATION OUTFADE
    const animCout = this.animationCtrl.create()
    .addElement(this.SC.nativeElement)
    .duration(300)
    .easing('step-start')
    .fromTo('color', "#ffffff" ,"#383838");

    const animOout = this.animationCtrl.create()
    .addElement(this.SO.nativeElement)
    .duration(300)
    .easing('step-start')
    .fromTo('color', "#ffffff" ,"#383838");

    const animDout = this.animationCtrl.create()
    .addElement(this.SD.nativeElement)
    .duration(300)
    .easing('step-start')
    .fromTo('color', "#ffffff" ,"#383838");

    const animEout = this.animationCtrl.create()
    .addElement(this.SE.nativeElement)
    .duration(300)
    .easing('step-start')
    .fromTo('color', "#ffffff" ,"#383838");

    const animC2out = this.animationCtrl.create()
    .addElement(this.SC2.nativeElement)
    .duration(300)
    .easing('step-start')
    .fromTo('color', "#ffffff" ,"#383838");
    
    const animHout = this.animationCtrl.create()
    .addElement(this.SH.nativeElement)
    .duration(300)
    .easing('step-start')
    .fromTo('color', "#ffffff" ,"#383838");
    
    const animAout = this.animationCtrl.create()
    .addElement(this.SA.nativeElement)
    .duration(300)
    .easing('step-start')
    .fromTo('color', "#ffffff" ,"#383838");

    const animTout = this.animationCtrl.create()
    .addElement(this.ST.nativeElement)
    .duration(300)
    .easing('step-start')
    .fromTo('color', "#ffffff" ,"#383838");

    const codechat = this.animationCtrl.create()
    .addElement(this.SC.nativeElement)
    .addElement(this.SO.nativeElement)
    .addElement(this.SD.nativeElement)
    .addElement(this.SE.nativeElement)
    .addElement(this.SC2.nativeElement)
    .addElement(this.SH.nativeElement)
    .addElement(this.SA.nativeElement)
    .addElement(this.ST.nativeElement)
    .duration(300)
    .easing('step-start')
    .fromTo('color',"#383838","#ffffff");
    
    const iconTitle = this.animationCtrl.create()
    .addElement(this.iconTitle.nativeElement)
    .duration(300)
    .easing('step-start')
    .fromTo('filter',
    "invert(100%) sepia(3%) saturate(2687%) hue-rotate(137deg) brightness(109%) contrast(101%) drop-shadow(0px 0px 3px #1e1e1e)",
    "invert(0%) sepia(0%) saturate(100%) hue-rotate(11deg) brightness(300%) contrast(300%) drop-shadow(0px 0px 30px var(--color-tema)");

    const animCursor = this.animationCtrl.create()
    .addElement(this.stick.nativeElement)
    .easing('linear')
    .duration(900)
    .iterations(Infinity)
    .keyframes([
      {offset: 0, color: '#1e1e1e'},
      {offset: 0.5, color: '#ffffff'},
      {offset: 1, color: '#1e1e1e'}
    ]);

    await animCin.play();
    await animOin.play();
    await animDin.play();
    await animEin.play();    
    await animCout.play();
    await animOout.play();
    await animDout.play();
    await animEout.play();
    await animC2in.play();
    await animHin.play();
    await animAin.play();
    await animTin.play();
    await animC2out.play();
    await animHout.play();
    await animAout.play();
    await animTout.play();
    await codechat.play();
    await iconTitle.play();
    animCursor.play();

  }

  setOpen(isOpen:boolean){
    this.isAlertOpen = isOpen;
  }

  login() {
    this.authService.login(this.email, this.password)
      .then(() => {
          // Si el inicio de sesión es exitoso, navega al chat:
          this.router.navigate(['/grupos']);
      })
      .catch((error: any) => {
          // Maneja el error (mostrar un mensaje, por ejemplo)
          console.error('Error en inicio de sesión:', error);
          // alert('Error en inicio de sesión: ' + error.message);
          this.error = error.message;
          this.setOpen(true);
      });
  }

  redirectToRegister() {
    this.router.navigate(['/register']);
  }
}


import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from 'src/app/auth.service'; // Asume que tienes un servicio de autenticación creado en una carpeta 'services'

@Component({
  selector: 'app-login',
  templateUrl: './login.page.html',
  styleUrls: ['./login.page.scss'],
})
export class LoginPage {

  email: string = '';
  password: string = '';

  constructor(
    private authService: AuthService,
    private router: Router
  ) { }

  login() {
    this.authService.login(this.email, this.password)
      .then(() => {
          // Si el inicio de sesión es exitoso, navega al chat:
          this.router.navigate(['/grupos']);
      })
      .catch((error: any) => {
          // Maneja el error (mostrar un mensaje, por ejemplo)
          console.error('Error en inicio de sesión:', error);
          alert('Error en inicio de sesión: ' + error.message);
      });
  }

  redirectToRegister() {
    this.router.navigate(['/register']);
  }
}


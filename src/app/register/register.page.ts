import { Component } from '@angular/core';
import { Router } from '@angular/router';
import { AuthService } from 'src/app/auth.service';  // Asume que tienes un servicio de autenticación creado en una carpeta 'services'

@Component({
  selector: 'app-register',
  templateUrl: './register.page.html',
  styleUrls: ['./register.page.scss'],
})
export class RegisterPage {

  username: string = '';
  email: string = '';
  password: string = '';

  constructor(
    private authService: AuthService,
    private router: Router
  ) { }

  register() {
    this.authService.register(this.username, this.email, this.password)
      .then(() => {
          // Si el registro es exitoso, navega al chat:
          this.router.navigate(['/grupos']);
      })
      .catch(error => {
          // Maneja el error (por ejemplo, mostrar un mensaje al usuario)
          console.error('Error en el registro:', error);
          alert('Error en el registro: ' + error.message);
      });
  }
}


import { Injectable } from '@angular/core';
import { BehaviorSubject } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class ThemeService {
  private themeSubject = new BehaviorSubject<string>('dark'); // Valor por defecto
  theme$ = this.themeSubject.asObservable();

  setTheme(theme: string) {
    this.themeSubject.next(theme);
    // También guardamos el tema en el local storage para que persista entre recargas de la página
    localStorage.setItem('app-theme', theme);
  }

  loadInitialTheme() {
    const savedTheme = localStorage.getItem('app-theme');
    if (savedTheme) {
      this.themeSubject.next(savedTheme);
    }
  }

  getCurrentTheme(): string {
    return this.themeSubject.value;
  }


}

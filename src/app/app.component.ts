import { Component } from '@angular/core';
import { ThemeService } from 'src/app/theme.service';

@Component({
  selector: 'app-root',
  templateUrl: 'app.component.html',
  styleUrls: ['app.component.scss'],
})
export class AppComponent {
  currentTheme!: string;

  constructor(private themeService: ThemeService) {
    this.themeService.theme$.subscribe(theme => {
      this.currentTheme = theme;
      this.setGlobalTheme(theme);
    });
  }

  setGlobalTheme(theme: string) {
    const body = document.body;
    body.setAttribute('data-theme', theme);
  }
  

}

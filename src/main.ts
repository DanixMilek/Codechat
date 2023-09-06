import { enableProdMode } from '@angular/core';
import { platformBrowserDynamic } from '@angular/platform-browser-dynamic';

import { AppModule } from './app/app.module';

import { initializeApp } from 'firebase/app';
import { getDatabase } from 'firebase/database';
import { environment } from './environments/environment';

// Inicializa Firebase
initializeApp(environment.firebase);
const app = initializeApp(environment.firebase);
const db = getDatabase(app);

if (environment.production) {
  enableProdMode();
}

platformBrowserDynamic().bootstrapModule(AppModule)
  .catch(err => console.log(err));

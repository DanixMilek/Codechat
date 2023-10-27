import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { RouteReuseStrategy } from '@angular/router';
import { IonicModule, IonicRouteStrategy } from '@ionic/angular';
import { AppComponent } from './app.component';
import { AppRoutingModule } from './app-routing.module';
import { NewlineToBreakPipe } from './newline-to-break.pipe';


import { AngularFireModule } from '@angular/fire/compat'; 
import { AngularFireAuthModule } from '@angular/fire/compat/auth';

import { environment } from '../environments/environment';
// import { Auth } from '@angular/fire/auth';
import { AuthService } from './auth.service';

@NgModule({
  declarations: [AppComponent, NewlineToBreakPipe],
  imports: [BrowserModule, 
    IonicModule.forRoot(), 
    AppRoutingModule,
    AngularFireModule.initializeApp(environment.firebase),
    AngularFireAuthModule,],
  providers: [
    { provide: RouteReuseStrategy, useClass: IonicRouteStrategy },
    AuthService, // Proporciona el servicio Auth en el módulo raíz
  ],
  bootstrap: [AppComponent],
})
export class AppModule {}

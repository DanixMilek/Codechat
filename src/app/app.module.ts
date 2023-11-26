import { NgModule } from '@angular/core';
import { BrowserModule } from '@angular/platform-browser';
import { RouteReuseStrategy } from '@angular/router';
import { IonicModule, IonicRouteStrategy } from '@ionic/angular';
import { AppComponent } from './app.component';
import { AppRoutingModule } from './app-routing.module';
import { NewlineToBreakPipe } from './newline-to-break.pipe';

import { FilePicker } from '@ionic-native/file-picker/ngx';

import { AngularFireModule } from '@angular/fire/compat'; 
import { AngularFireAuthModule } from '@angular/fire/compat/auth';
import { AngularFirestoreModule } from '@angular/fire/compat/firestore';

import { environment } from '../environments/environment';
// import { Auth } from '@angular/fire/auth';
import { AuthService } from './auth.service';
import { FormsModule } from '@angular/forms';
import { ModalNombreGrupoComponent } from './chat/modal-nombre-grupo/modal-nombre-grupo.component';
@NgModule({
  declarations: [AppComponent, NewlineToBreakPipe,ModalNombreGrupoComponent],
  imports: [BrowserModule, 
    IonicModule.forRoot(),
    FormsModule, 
    AppRoutingModule,
    AngularFireModule.initializeApp(environment.firebase),
    AngularFireAuthModule,
    AngularFirestoreModule],
  providers: [
    { provide: RouteReuseStrategy, useClass: IonicRouteStrategy },
    FilePicker,
    AuthService, // Proporciona el servicio Auth en el módulo raíz
  ],
  bootstrap: [AppComponent],
})
export class AppModule {}

import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { CUSTOM_ELEMENTS_SCHEMA } from '@angular/core';
import { IonicModule } from '@ionic/angular';
import { NombreGrupoModalComponent } from 'src/app/grupos/nombre-grupo-modal/nombre-grupo-modal.component';

import { GruposPageRoutingModule } from './grupos-routing.module';

import { GruposPage } from './grupos.page';

@NgModule({
  imports: [
    CommonModule,
    FormsModule,
    IonicModule,
    GruposPageRoutingModule
  ],
  declarations: [GruposPage, NombreGrupoModalComponent], // Añade el componente aquí
  schemas: [CUSTOM_ELEMENTS_SCHEMA]
})
export class GruposPageModule {}


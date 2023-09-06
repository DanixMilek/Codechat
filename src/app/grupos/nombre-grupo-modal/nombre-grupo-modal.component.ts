import { Component } from '@angular/core';
import { ModalController } from '@ionic/angular';

@Component({
  selector: 'app-nombre-grupo-modal',
  templateUrl: './nombre-grupo-modal.component.html',
  styleUrls: ['./nombre-grupo-modal.component.scss'],
})
export class NombreGrupoModalComponent {

  nombre: string = '';

  constructor(private modalController: ModalController) {}

  cerrarModal() {
    if (this.nombre.trim() !== '') {
      this.modalController.dismiss(this.nombre.trim());
    } else {
      // Cierra el modal sin devolver nada si el nombre está vacío
      this.modalController.dismiss(null);
    }
  }
}


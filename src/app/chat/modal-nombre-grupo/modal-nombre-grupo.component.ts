import { Component,Input } from '@angular/core';
import { ModalController } from '@ionic/angular';
import { AngularFirestore } from '@angular/fire/compat/firestore';
import { GruposService } from '../../grupos.service';
import { NavigationStart, Router } from '@angular/router';
import { ActivatedRoute } from '@angular/router';

@Component({
  selector: 'app-modal-nombre-grupo',
  templateUrl: './modal-nombre-grupo.component.html',
  styleUrls: ['./modal-nombre-grupo.component.scss'],
})
export class ModalNombreGrupoComponent {
  @Input() nuevoNombre!: string;
  @Input() grupoId!: string;

  constructor(private modalController: ModalController, 
              private afs: AngularFirestore,
              private grupoService: GruposService,
              private router: Router,
              private route: ActivatedRoute) {

                this.router.events.subscribe((event) => {
                  if (event instanceof NavigationStart) {
                    console.log('Navegación Iniciada:', event.url);
                  }
                });
              }


              
  async closeModal() {
    await this.modalController.dismiss({
      dismissed: true,
      nuevoNombre: this.nuevoNombre
    });
  }
              
  async cambiarNombre() {
    try {
      
      const grupoInfo = await this.grupoService.getGrupoById(this.grupoId);
      // Lógica para cambiar el nombre en la base de datos (por ejemplo, Firebase)
      if (grupoInfo) {
        // Lógica para cambiar el nombre en la base de datos (por ejemplo, Firebase)
        await this.afs.collection('grupos').doc(this.grupoId).update({ nombre: this.nuevoNombre });

        // Cierra el modal después de realizar la operación
        await this.modalController.dismiss({ nuevoNombre: this.nuevoNombre });
      // Emite el evento para notificar el cambio en el grupoId
      this.grupoService.setGrupoId(this.grupoId);
      } else {
        console.error('No se encontró el grupo con el ID:', this.grupoId);
        // Maneja el error según tus necesidades
      }    } catch (error) {
      console.error('Error al cambiar el nombre del grupo:', error);
      // Maneja el error según tus necesidades
    }
  }
}
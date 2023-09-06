import { Component, OnInit, ViewEncapsulation } from '@angular/core';
import { signOut } from 'firebase/auth';
import { GruposService } from 'src/app/grupos.service';
import { getFirestore, collection, addDoc, getDocs, where } from 'firebase/firestore';
import { ModalController } from '@ionic/angular';
import { NombreGrupoModalComponent } from 'src/app/grupos/nombre-grupo-modal/nombre-grupo-modal.component';
import { Router } from '@angular/router';
import { onAuthStateChanged, getAuth } from 'firebase/auth';
@Component({
  selector: 'app-grupos',
  templateUrl: './grupos.page.html',
  styleUrls: ['./grupos.page.scss'],
})
export class GruposPage implements OnInit {

  public codigoGrupo: string = '';

  public grupos: any[] = []; // Simulará una lista de grupos por ahora

  constructor(private gruposService: GruposService, private modalCtrl: ModalController,private router: Router ) {}


  ngOnInit() {
    const auth = getAuth();
    onAuthStateChanged(auth, (user) => {
        if (user) {
            this.cargarGrupos();
        }
    });
}

  cargarGrupos() {
    this.gruposService.obtenerGruposDelUsuario()
        .then(grupos => {
            this.grupos = grupos;
            console.log("Grupos obtenidos: ", grupos);
        })
        .catch(error => {
            console.error("Error al obtener grupos:", error);
        });
}


  abrirChat(grupoId: string) {
    // Navega al chat del grupo seleccionado con el ID como parámetro
    this.router.navigate(['/chat', grupoId]);
  }


  eliminarDeGrupo(grupoId: string) {
    this.gruposService.eliminarUsuarioDelGrupo(grupoId).then(() => {
      console.log('Usuario eliminado del grupo con éxito');
      // Recargar la lista de grupos después de eliminar
      this.cargarGrupos();
    }).catch(error => {
      console.error('Error al eliminar usuario del grupo:', error);
    });
  }

  async agregarGrupo() {
    const modal = await this.modalCtrl.create({
      component: NombreGrupoModalComponent
    });
    
    modal.onDidDismiss().then(dataReturned => {
      if (dataReturned.data !== null) {
        this.gruposService.crearGrupo(dataReturned.data).then(codigo => {
          console.log('Grupo creado con éxito. Código:', codigo);
          this.cargarGrupos();
        }).catch(error => {
          console.error('Error al crear el grupo:', error);
        });
      }
    });
  
    return await modal.present();
  }
  

  unirseAGrupo(codigo: string) {
    this.gruposService.unirseAGrupoPorCodigo(codigo).then(() => {
        console.log('Unido al grupo con éxito.');
        // Recargar la lista de grupos después de unirse.
        this.cargarGrupos();
    }).catch(error => {
      console.error('Error al unirse al grupo:', error);
    });
  }


  // Funcionalidad de cerrar sesión
  logout() {
    const auth = getAuth();
    signOut(auth).then(() => {
      this.router.navigate(['/login']);
    }).catch((error) => {
      console.error("Error al cerrar sesión: ", error);
    });
  }
}

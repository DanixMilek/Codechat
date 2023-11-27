import { Injectable } from '@angular/core';
import { getDatabase, ref, push, set, remove, query, onValue, off, orderByChild, equalTo } from 'firebase/database';
import { getAuth } from 'firebase/auth';
import { getFirestore, collection, doc, getDoc, addDoc, getDocs, where, updateDoc } from 'firebase/firestore';
import { query as firestoreQuery } from 'firebase/firestore';
import { DocumentSnapshot } from 'firebase/firestore';
import { BehaviorSubject, Subject } from 'rxjs';


@Injectable({
  providedIn: 'root'
})
export class GruposService {

  private db = getDatabase();
  private auth = getAuth();
  private grupoIdSource = new Subject<string>();
  grupoId$ = this.grupoIdSource.asObservable();
  
  constructor() { }


  setGrupoId(grupoId: string) {
    this.grupoIdSource.next(grupoId);
  }
  

  async unirseAGrupoPorCodigo(codigo: string): Promise<void> {
    const db = getFirestore();
    const gruposRef = collection(db, 'grupos');
    const q = firestoreQuery(gruposRef, where('codigo', '==', codigo));
    const snapshot = await getDocs(q);

    if (!snapshot.empty) {
        const grupo = snapshot.docs[0];
        const grupoData = grupo.data();
        
        if (grupoData) {
            const miembros = grupoData["miembros"] || [];
            
            if (!miembros.includes(this.auth.currentUser?.uid)) {
                miembros.push(this.auth.currentUser?.uid);
                await updateDoc(grupo.ref, { miembros: miembros });

                // Añadir al usuario como miembro del grupo en la base de datos en tiempo real.
                if (this.auth.currentUser?.uid) {
                    const userGroupId = grupo.id;
                    set(ref(this.db, 'user-groups/' + this.auth.currentUser.uid + '/' + userGroupId), {
                        id: userGroupId,
                        joined: Date.now()
                    });
                }
            }
        }
    } else {
        throw new Error('Código no válido o grupo no encontrado.');
    }
}


async obtenerGruposDelUsuario(): Promise<any[]> {
  const userId = this.auth.currentUser?.uid;

  if (!userId) {
      return Promise.reject("Usuario no autenticado");
  }

  const gruposIds: string[] = [];
  const userGroupsRef = query(ref(this.db, 'user-groups/' + userId), orderByChild('joined'));
  
  const snapshot = await new Promise<any>((resolve, reject) => {
      onValue(userGroupsRef, resolve, reject);
  });

  snapshot.forEach((childSnapshot: any) => {
      const grupoId = childSnapshot.key;
      if (grupoId) {
          gruposIds.push(grupoId);
      }
  });

  if (!gruposIds.length) {
      return [];
  }

  const gruposDetalles: any[] = [];
  for (const groupId of gruposIds) {
      const grupoData = await this.getGrupoById(groupId); // Aquí el await es válido porque estamos dentro de una función async.
      if (grupoData) {
          gruposDetalles.push(grupoData);
      }
  }

  return gruposDetalles;
}



  async getGrupoById(groupId: string): Promise<any | null> {
    const db = getFirestore();
    const grupoRef = doc(db, 'grupos', groupId);
    const grupoSnapshot: DocumentSnapshot<any> = await getDoc(grupoRef);
    if (grupoSnapshot.exists()) {
        return { id: groupId, ...grupoSnapshot.data() };
    } else {
        return null;
    }
}

async eliminarUsuarioDelGrupo(grupoId: string): Promise<void> {
  const userId = this.auth.currentUser?.uid;

  if (!userId) {
    return Promise.reject("Usuario no autenticado");
  }

  // Eliminar la referencia en la base de datos en tiempo real
  await remove(ref(this.db, 'user-groups/' + userId + '/' + grupoId));

  // Eliminar al usuario del grupo en Firestore
  const db = getFirestore();
  const grupoRef = doc(db, 'grupos', grupoId);
  const grupoSnapshot: DocumentSnapshot<any> = await getDoc(grupoRef);

  if (grupoSnapshot.exists()) {
      const grupoData = grupoSnapshot.data();
      const miembros = grupoData?.miembros || [];

      const index = miembros.indexOf(userId);
      if (index > -1) {
          miembros.splice(index, 1);
          await updateDoc(grupoRef, { miembros: miembros });
      }
  } else {
      console.error("Grupo no encontrado en Firestore con el ID:", grupoId);
  }
}


  async crearGrupo(nombre: string): Promise<string> {
    const db = getFirestore();
    const codigo = this.generarCodigo();
    const grupo = {
        nombre: nombre,
        codigo: codigo,
        miembros: [this.auth.currentUser?.uid]  // Asume que el creador se une automáticamente.
    };
    
    const newGroupRef = await addDoc(collection(db, 'grupos'), grupo);

    // Añadir al usuario como miembro del grupo en la base de datos en tiempo real.
    if (this.auth.currentUser?.uid) {
        const userGroupId = newGroupRef.id;
        set(ref(this.db, 'user-groups/' + this.auth.currentUser.uid + '/' + userGroupId), {
            id: userGroupId,
            joined: Date.now()
        });
    }

    return codigo;
  }


  private generarCodigo(): string {
    return Math.random().toString(36).substr(2, 9);
}
}



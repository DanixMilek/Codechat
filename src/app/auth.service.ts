import { Injectable } from '@angular/core';
import { getAuth, createUserWithEmailAndPassword, signInWithEmailAndPassword, AuthError, signOut} from 'firebase/auth';
import { getFirestore, doc, updateDoc, setDoc, getDoc,} from 'firebase/firestore';
import { ThemeService } from 'src/app/theme.service';
import { AngularFireAuth } from "@angular/fire/compat/auth";
import { Observable, map } from 'rxjs';
import { Auth, onAuthStateChanged } from '@angular/fire/auth';
@Injectable({
  providedIn: 'root'
})
export class AuthService {
  private auth = getAuth();  // Inicialización de Firebase Auth
  private db = getFirestore();  // Inicialización de Firestore
  private userColor: string = '#FFFFFF'; // Color por defecto.
  constructor(private ThemeService: ThemeService, 
    private afAuth: AngularFireAuth) { }

  setUserColor(color: string): void {
    this.userColor = color;
  }

  getUserColor(): string {
      return this.userColor;
  }

  // Función para crear la estructura del usuario después del registro
  private async createUserDocument(uid: string, username: string, color: string) {
    const userDocRef = doc(this.db, 'users', uid);
    return setDoc(userDocRef, {
      id: uid,
      username: username,
      color: color,
      themeColor: this.ThemeService.getCurrentTheme() 
    });
  }

  isAuthenticated(): Observable<boolean> {
    return new Observable((observer) => {
      const unsubscribe = onAuthStateChanged(this.auth, (user) => {
        if (user) {
          observer.next(true);
        } else {
          observer.next(false);
        }
        observer.complete();
        unsubscribe();
      });
    });
  }

  currentUserId(): string | null {
    return this.auth.currentUser?.uid || null;
  }



  // Función actualizada de registro
  async register(username: string, email: string, password: string): Promise<void> {
    try {
      const currentTheme = this.ThemeService.getCurrentTheme();
      let defaultColor: string;

      switch (currentTheme) {
        case 'dark':
          defaultColor = '#FFFFFF';
          break;
        case 'light':
          defaultColor = '#000000';
          break;
        case 'terminal':
          defaultColor = '#33FF33'; // Puedes ajustar a otro tono de verde si lo prefieres
          break;
        default:
          defaultColor = '#000000'; // Valor por defecto en caso de que no haya coincidencia
      }

      const result = await createUserWithEmailAndPassword(this.auth, email, password);
      if (result.user) {
        await this.createUserDocument(result.user.uid, username, defaultColor);
      }
    } catch (error) {
      throw error;
    }
    await this.loadUserPreferences();
  }




  // Iniciar sesión con email y contraseña
  async login(email: string, password: string): Promise<void> {
    try {
      await signInWithEmailAndPassword(this.auth, email, password);
    } catch (error) {
      console.error("Error al iniciar sesión:", error);
      throw error;  // Re-lanza el error para manejarlo en el componente
    }
    await this.loadUserPreferences();
  }

  async loadUserPreferences() {
    const userId = this.currentUserId();
    if (userId) {
      const userDocRef = doc(this.db, 'users', userId);
      const docSnapshot = await getDoc(userDocRef);
      if (docSnapshot.exists()) {
        const userData = docSnapshot.data();
        if (userData && userData["themeColor"]) {
          this.ThemeService.setTheme(userData["themeColor"]);
          // Revisa y actualiza el color de chat si es necesario:
          if (userData["color"] === "#000000" || userData["color"] === "#FFFFFF") {
            const newColor = this.getDefaultChatColorForTheme();
            await updateDoc(userDocRef, {
              color: newColor
            });
            this.setUserColor(newColor);
          }
        }
      }
    }
  }
  
  getDefaultChatColorForTheme(): string {
    const currentTheme = this.ThemeService.getCurrentTheme(); // Asumiendo que hay una función que obtiene el tema actual
  
    switch (currentTheme) {
      case 'dark':
        return '#FFFFFF';
      case 'light':
        return '#000000';
      case 'terminal':
        return '#33FF33';
      default:
        return '#000000';
    }
  }
  
  
  

  // Cerrar sesión
  async logout(): Promise<void> {
    try {
      await signOut(this.auth);
    } catch (error) {
      console.error("Error al cerrar sesión:", error);
      throw error;  // Re-lanza el error para manejarlo en el componente
    }
  }

  // Recuperar el nombre de usuario del usuario autenticado desde Firestore
  async getUsername(): Promise<string | null> {
    const user = this.auth.currentUser;

    if (user) {
      const userDocRef = doc(this.db, 'users', user.uid);
      const userDoc = await getDoc(userDocRef);
      
      if (userDoc.exists()) {
        return (userDoc.data() as any).username;
      } else {
        console.error("Documento de usuario no encontrado");
        return null;
      }
    } else {
      console.error("Usuario no autenticado");
      return null;
    }
  }

  obtenerDatosUsuario(): any {
    // Puedes hacer una llamada a Firebase aquí para obtener los datos del usuario.
    // Este es solo un esquema. 
    return {
      username: 'Juan',
      estilo: 'default',
      colorChat: 'green'
    };
  }
  
  actualizarPerfil(datos: any): void {
    // Aquí puedes hacer una llamada a Firebase para actualizar los datos del usuario.
  }
  
}


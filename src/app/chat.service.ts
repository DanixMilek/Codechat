import { Observable } from 'rxjs';
import { getFirestore, addDoc, collection, query, orderBy, onSnapshot } from 'firebase/firestore';
import { getAuth } from 'firebase/auth';

const db = getFirestore();

export class ChatService {
  db = getFirestore();

  getMessages() {
    const messagesCollection = collection(this.db, 'messages');
    const messagesQuery = query(messagesCollection, orderBy('timestamp'));
    return new Observable(observer => {
      const unsubscribe = onSnapshot(messagesQuery, snapshot => {
        const messages = snapshot.docs.map(doc => ({ ...doc.data(), id: doc.id }));
        observer.next(messages);
      });

      // Retorna una función para desuscribirse del snapshot cuando ya no es necesario.
      return () => unsubscribe();
    });
  }


  sendMessage(text: string) {
    const auth = getAuth();
    const username = auth.currentUser?.displayName || 'Anonimo';
  
    return addDoc(collection(db, 'messages'), {
      text: text,
      timestamp: Date.now(),
      username: username
    });
  }
}


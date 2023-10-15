import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { getFirestore, doc, onSnapshot, updateDoc, collection, deleteDoc } from 'firebase/firestore';
import { DocumentSnapshot } from 'firebase/firestore';
import { AuthService } from 'src/app/auth.service';
import Quill from 'quill';

@Component({
  selector: 'app-editor',
  templateUrl: './editor.page.html',
  styleUrls: ['./editor.page.scss'],
})
export class EditorPage implements OnInit {
  public docContent: string = '';
  private docId: string | null = null;
  private docRef: any;
  private db: any;
  private quill: any;
  public grupoId: string | null = null;
  private updateTimeout?: any;

  public activeUsers: string[] = [];

  private isLoading: boolean = true; 

  public isSaved: boolean = true; // suponemos que comienza en un estado guardado.
  public saveStatus: string = "Todo guardado!";


  constructor(
    private authService: AuthService,
    private activatedRoute: ActivatedRoute,
    private router: Router
  ) {
    this.db = getFirestore();
  }


  ngOnInit() {
    
    this.docId = this.activatedRoute.snapshot.paramMap.get('documentId');
    this.grupoId = this.activatedRoute.snapshot.queryParamMap.get('grupoId');

    if (!this.docId) {
        console.error('No se proporcionó docId.');
        return;
    }
    this.quill = new Quill('#editor', {
      theme: 'snow'
    });
    this.docRef = doc(this.db, 'documentos', this.docId);
    console.log(this.docId + " y el docREf: " + this.docRef);
    this.quill.on('text-change', this.handleTextChange.bind(this));
    this.loadDocument();
  }

    
  loadDocument() {
    onSnapshot(this.docRef, (docSnapshot: DocumentSnapshot) => {
        if (docSnapshot.exists()) {
            const serverContentJSON = docSnapshot.data()["content"];
            const serverContent = JSON.parse(serverContentJSON);

            this.quill.setContents(serverContent);
            this.isLoading = false; // El contenido ha sido cargado
        }
    });
  }
  
  handleTextChange() {
    if (this.isLoading) return; 

    this.isSaved = false;
    this.saveStatus = "Guardando...";

    clearTimeout(this.updateTimeout);
    this.updateTimeout = setTimeout(async () => {
        const currentContentJSON = JSON.stringify(this.quill.getContents());
        if (this.docRef) {
            try {
                await updateDoc(this.docRef, { id: this.docId, content: currentContentJSON });
                this.isSaved = true;
                this.saveStatus = "Todo guardado!";
            } catch (error) {
                this.saveStatus = "Error al guardar. Intenta de nuevo.";
            }
        }
    }, 3500); // 3,5 segundos
  }


  goBackToChat() {
    if (this.grupoId) {
      this.router.navigate(['/chat', this.grupoId]);
    } else {
      // Redirige a algún lugar predeterminado si no hay grupoId
      this.router.navigate(['/']);
    }
  }
  
  
}

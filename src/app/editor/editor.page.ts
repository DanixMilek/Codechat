import { Component, OnInit } from '@angular/core';
import { ActivatedRoute, Router } from '@angular/router';
import { getFirestore, doc, onSnapshot, updateDoc } from 'firebase/firestore';
import { DocumentSnapshot } from 'firebase/firestore';
import { AuthService } from 'src/app/auth.service';
import * as ace from 'ace-builds';
import 'ace-builds/src-noconflict/mode-html';
import 'ace-builds/src-noconflict/mode-css';
import 'ace-builds/src-noconflict/mode-javascript';

import 'ace-builds/src-noconflict/theme-monokai'; // Tema que prefieras
import 'ace-builds/src-noconflict/theme-sqlserver';
import 'ace-builds/src-noconflict/theme-gob';

import { ThemeService } from '../theme.service';


@Component({
  selector: 'app-editor',
  templateUrl: './editor.page.html',
  styleUrls: ['./editor.page.scss'],
})
export class EditorPage implements OnInit {
  private docId: string | null = null;
  private docRef: any;
  private db: any;
  private htmlEditor: any;
  private cssEditor: any;
  private jsEditor: any;
  public grupoId: string | null = null;
  private updateTimeout?: any;

  public isSaved: boolean = true;
  public saveStatus: string = 'Guardado';


  constructor(
    private authService: AuthService,
    private activatedRoute: ActivatedRoute,
    private router: Router,
    private themeService: ThemeService
  ) {
    this.db = getFirestore();
  }


  ngOnInit() {
    
    this.docId = this.activatedRoute.snapshot.paramMap.get('documentId');
    this.grupoId = this.activatedRoute.snapshot.queryParamMap.get('grupoId');

    ace.config.set('basePath', 'assets/ace-builds');

    if (!this.docId) {
      console.error('No se proporcionó docId.');
      return;
    }

    this.setupCodeEditors();
    this.docRef = doc(this.db, 'documentos', this.docId);
    this.loadCodeFromDatabase();

    
    this.themeService.theme$.subscribe((theme) => {
      this.changeEditorTheme(theme);
    });
  }

  changeEditorTheme(theme: string) {
    if(theme=='terminal'){
      this.htmlEditor.setTheme(`ace/theme/gob`);
      this.cssEditor.setTheme(`ace/theme/gob`);
      this.jsEditor.setTheme(`ace/theme/gob`);
    }else if(theme=='dark'){
      this.htmlEditor.setTheme(`ace/theme/monokai`);
      this.cssEditor.setTheme(`ace/theme/monokai`);
      this.jsEditor.setTheme(`ace/theme/monokai`);
    }else if(theme=='light'){
      this.htmlEditor.setTheme(`ace/theme/sqlserver`);
      this.cssEditor.setTheme(`ace/theme/sqlserver`);
      this.jsEditor.setTheme(`ace/theme/sqlserver`);
    }
}


  setupCodeEditors() {
    this.htmlEditor = ace.edit("htmlEditor");
    this.htmlEditor.session.setMode("ace/mode/html");
    this.htmlEditor.on('change', this.updatePreview.bind(this));
    this.htmlEditor.on('change', this.handleCodeChange.bind(this));


    this.cssEditor = ace.edit("cssEditor");
    this.cssEditor.session.setMode("ace/mode/css");
    this.cssEditor.on('change', this.updatePreview.bind(this));
    this.cssEditor.on('change', this.handleCodeChange.bind(this));

    this.jsEditor = ace.edit("jsEditor");
    this.jsEditor.session.setMode("ace/mode/javascript");
    this.jsEditor.on('change', this.updatePreview.bind(this));
    this.jsEditor.on('change', this.handleCodeChange.bind(this));

  }

  updatePreview() {
    console.log("updatePreview called");
    const html = this.htmlEditor.getValue();
    const css = this.cssEditor.getValue();
    const js = this.jsEditor.getValue();

    const iframe: any = document.getElementById('preview');
    const iframeDocument = iframe.contentWindow.document; 
    try{
    iframeDocument.open();
    iframeDocument.write(`
        <style>
            ${css}
        </style>
        ${html}
        <script>
            ${js}
        </script>
    `);
    iframeDocument.close();
    } catch (error) {
      console.error("Error ejecutando el código del usuario:", error);
      // También puedes mostrar algún mensaje al usuario aquí
    }
  }

  loadCodeFromDatabase() {
    onSnapshot(this.docRef, (docSnapshot: DocumentSnapshot) => {
        if (docSnapshot.exists()) {
            this.htmlEditor.setValue(docSnapshot.data()["html"] || "", 1);
            this.cssEditor.setValue(docSnapshot.data()["css"] || "", 1);
            this.jsEditor.setValue(docSnapshot.data()["js"] || "", 1);
            this.updatePreview();
        }
    });
  }

    
  handleCodeChange() {
    console.log("handleCodeChange called");
    this.isSaved = false;  // Cuando se produce un cambio, se marca como no guardado
    this.saveStatus = 'Guardando...';

    clearTimeout(this.updateTimeout);
    this.updateTimeout = setTimeout(async () => {
        const htmlCode = this.htmlEditor.getValue();
        const cssCode = this.cssEditor.getValue();
        const jsCode = this.jsEditor.getValue();

        if (this.docRef) {
            await updateDoc(this.docRef, {  // Se agrega await para esperar que se complete la actualización
                html: htmlCode,
                css: cssCode,
                js: jsCode
            });
            
            // Una vez completada la actualización, cambia el estado a "Guardado"
            this.isSaved = true;
            this.saveStatus = 'Guardado';
            this.updatePreview();
        }
    }, 3500);  // medio segundo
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

import { Component, OnInit, ViewChild, ChangeDetectionStrategy, ChangeDetectorRef } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { getAuth, signOut } from 'firebase/auth';
import { getFirestore, collection, doc, getDoc, addDoc, query, where, onSnapshot, orderBy } from 'firebase/firestore';
import { AuthService } from 'src/app/auth.service';
import { IonContent } from '@ionic/angular';
import { ref, uploadBytesResumable, getDownloadURL } from 'firebase/storage';
import { getStorage } from 'firebase/storage';
import { DomSanitizer, SafeResourceUrl, SafeUrl } from '@angular/platform-browser';
import { ModalController } from '@ionic/angular';
import { ModalNombreGrupoComponent } from '../chat/modal-nombre-grupo/modal-nombre-grupo.component';
//Imports Capacitor
import { Filesystem, Directory, Encoding } from '@capacitor/filesystem';
import {Camera, CameraResultType, CameraSource, GalleryPhoto } from '@capacitor/camera';
//import { Plugins } from '@capacitor/core';
//const { Gallery } = Plugins;
import { GruposService } from '../grupos.service';
//-----------------
//import { Camera, CameraOptions } from '@ionic-native/camera/ngx';
import { File as FileC } from '@ionic-native/file/ngx';
import { FilePath } from '@ionic-native/file-path/ngx';
import { Camera as CameraC, CameraOptions } from '@ionic-native/camera/ngx';


interface MessageFragment {
  type: 'text' | 'code';
  content: string;
}

@Component({
  selector: 'app-chat',
  templateUrl: './chat.page.html',
  styleUrls: ['./chat.page.scss'],
  changeDetection: ChangeDetectionStrategy.OnPush
})
export class ChatPage implements OnInit {

  @ViewChild(IonContent, { static: false }) content!: IonContent;

  public nombreGrupo?: string;
  public codigoGrupo?: string;
  public fileType: string | null = null;
  public messages: any[] = [];
  public newMessage: string = '';
  private userSentMessage: boolean = false;
  private grupoId?: string;
  public fileURL: string | null = null;

  public uploadingFile: boolean = false;
  public uploadProgress: number = 0;


  private messageIds: { [id: string]: boolean } = {};

  mediaRecorder: any;
  audioChunks: any[] = [];
  private db: any;

  constructor(
    private camera: CameraC,
    private file: FileC,
    private filePath: FilePath,
    private authService: AuthService,
    private router: Router,
    private activatedRoute: ActivatedRoute,
    private sanitizer: DomSanitizer,
    private cdRef: ChangeDetectorRef,
    private modalController: ModalController,private gruposService: GruposService
  ) {
    this.db = getFirestore();
  }

  ngOnInit() {
    this.gruposService.grupoId$.subscribe((grupoId) => {
      // Realiza acciones necesarias cuando se emite el evento (por ejemplo, actualización de datos)
      this.grupoId = grupoId;
      // Llama a las funciones que necesitas para cargar los datos actualizados
    });
    this.grupoId = this.activatedRoute.snapshot.paramMap.get('grupoId')!;
    this.loadGroupNameAndCode();
    this.loadMessages();
  }

  async openModal() {
    const modal = await this.modalController.create({
      component: ModalNombreGrupoComponent,
      componentProps: {
        grupoId: this.grupoId,
      },
    });

  modal.onDidDismiss().then((result) => {
    if (result.data && result.data.dismissed && result.data.nuevoNombre) {
      // El modal se cerró con éxito, y hay un nuevo nombre
      // Aquí puedes tomar decisiones adicionales si es necesario

      // Por ejemplo, podrías navegar a la misma ruta para forzar la recarga
      this.router.navigateByUrl(`/chat/${this.grupoId}`, { skipLocationChange: true }).then(() => {
        this.router.navigate([`chat/${this.grupoId}`]);
      });
    }
  });

  return await modal.present();
}

  isValidUrl(url: string): boolean {
    try {
      new URL(url);
      return true;
    } catch (_) {
      return false;
    }
  }
  
  getSafeImageUrl(url: string): SafeUrl {
    return this.sanitizer.bypassSecurityTrustUrl(url);
  }


  getSafeVideoUrl(url: string): SafeResourceUrl {
    return this.sanitizer.bypassSecurityTrustResourceUrl(url);
  }


  async loadGroupNameAndCode() {
    if (!this.grupoId) return;

    const docRef = doc(this.db, 'grupos', this.grupoId);
    const docSnapshot = await getDoc(docRef);
    
    if (docSnapshot.exists()) {
      const grupoData = docSnapshot.data();
      this.nombreGrupo = grupoData["nombre"];
      this.codigoGrupo = grupoData["codigo"];
    }
  }


  startRecording() {
    navigator.mediaDevices.getUserMedia({ audio: true })
    .then(stream => {
      this.mediaRecorder = new MediaRecorder(stream);
      this.audioChunks = [];

      this.mediaRecorder.ondataavailable = (event: any) => {
        this.audioChunks.push(event.data);
      };

      this.mediaRecorder.onstop = () => {
        const audioBlob = new Blob(this.audioChunks, { type: 'audio/wav' });
        const audioFile = new File([audioBlob], 'recorded-audio.wav', { type: 'audio/wav', lastModified: Date.now() });
        if (confirm("¿Deseas enviar el audio?")) {
          this.uploadFile(audioFile);
        }
      };

      this.mediaRecorder.start();
    })
    .catch(error => {
      console.error("Error al acceder al dispositivo de grabación:", error);
    });
  }

  stopRecording() {
    if (this.mediaRecorder) {
      this.mediaRecorder.stop();
    }
  }

  //Funciones Modificadas con Capacitor
  async onFileSelected(event: any) {
    try {
      const image = await Camera.getPhoto({
        quality: 90,
        allowEditing: false,
        resultType: CameraResultType.Uri,
        source: CameraSource.Photos,
      });
  
      if (image.webPath) {
        const blob = await fetch(image.webPath).then((r) => r.blob());
        const file = new File([blob], 'uploaded-file', { type: blob.type });
  
        this.uploadFile(file);
      } else {
        console.error("La propiedad webPath está indefinida en la imagen capturada.");
      }
    } catch (error) {
      console.error("Error al seleccionar archivo:", error);
    }
  }

  async uploadFile(file: File) {
    try {
      const { detectedFileType, fileCategory } = this.determineFileTypeAndCategory(file);
      this.fileType = detectedFileType;
  
      const tempDirectory = Directory.Cache;
      const tempFile = await Filesystem.writeFile({
        path: file.name,
        data: file,
        directory: tempDirectory,
      });
      const tempFileContent = await Filesystem.readFile({
        path: tempFile.uri,
        directory: tempDirectory,
      });
  
      const tempFileBlob = new Blob([tempFileContent.data], { type: file.type });
  
      const storageRef = ref(getStorage(), `${fileCategory}/` + tempFile.uri);
  
      const uploadTask = uploadBytesResumable(storageRef, tempFileBlob);
  
      this.uploadingFile = true; // Al inicio del proceso
  
      uploadTask.on('state_changed',
        snapshot => {
          this.uploadProgress = (snapshot.bytesTransferred / snapshot.totalBytes);
          console.log(`Carga es ${this.uploadProgress * 100}% completa`);
          this.cdRef.markForCheck();
        },
        error => {
          console.error("Error al cargar archivo:", error);
          this.uploadingFile = false; // Si hay un error
        },
        async () => {
          this.fileURL = await getDownloadURL(uploadTask.snapshot.ref);
          console.log('URL del archivo:', this.fileURL);
  
          await Filesystem.deleteFile({
            path: tempFile.uri,
            directory: tempDirectory,
          });
  
          this.uploadingFile = false; // Al finalizar la carga
        }
      );
    } catch (error) {
      console.error("Error al procesar archivo:", error);
      this.uploadingFile = false;
    }
  }
  //-----------------------------------
  determineFileTypeAndCategory(file: File): { detectedFileType: string, fileCategory: string } {
    let detectedFileType: string;
    let fileCategory: string;

    if (file.type.startsWith('audio')) {
      detectedFileType = 'audio';
      fileCategory = 'audios';
    } else if (file.type.startsWith('image')) {
      detectedFileType = 'image';
      fileCategory = 'images';
    } else if (file.type.startsWith('video')) {
      detectedFileType = 'video';
      fileCategory = 'videos';
    } else {
      detectedFileType = 'chat_files';
      fileCategory = 'chat_files';
    }

    return { detectedFileType, fileCategory };
  }

  async openGallery() {
    try {
      const image = await Camera.getPhoto({
        quality: 90,
        allowEditing: false,
        resultType: CameraResultType.Uri,
        source: CameraSource.Photos,
      });
  
      if (image.webPath) {
        const blob = await fetch(image.webPath).then((r) => r.blob());
        const file = new File([blob], 'uploaded-file', { type: blob.type });
  
        this.uploadFile(file);
      } else {
        console.error("La propiedad webPath está indefinida en la imagen capturada.");
      }
    } catch (error) {
      console.error("Error al seleccionar archivo:", error);
    }
  }

  private scrollToBottom(): void {
    setTimeout(() => {
      this.content.scrollToBottom(100);
    }, 500);
  }

  // Cargar mensajes de Firestore
  private async addMessageToFirestore(data: any) {
    try {
        const messagesRef = collection(this.db, 'messages');

        if (data.type === 'editor-link') {
            // Aquí manejas el envío de un mensaje que es un enlace al editor.
            // La estructura básica podría ser algo así:
            console.log("hola");
            const editorLinkMessage = {
                type: 'editor-link',
                timestamp: new Date(),
                documentId: data.documentId,
                grupoId: data.grupoId, 
                username: data.username,
                text: 'Haz clic para abrir el editor',
                // ... otros campos que normalmente incluyes en un mensaje, como el usuario, etc.
            };
            console.log("Agregando mensaje de enlace de editor a Firestore...");
            await addDoc(messagesRef, editorLinkMessage);
           console.log("Mensaje de enlace de editor agregado.");


        } else {
            // Tu código existente para enviar un mensaje tradicional
            await addDoc(messagesRef, data);
            this.newMessage = '';
            this.fileURL = null;
            this.fileType = null;
            this.scrollToBottom();
        }
    } catch (error) {
        console.error("Error al enviar mensaje: ", error);
    }
 }


  async createEditorDocument(): Promise<string> {
    // Aquí, estamos usando Firestore. Ajusta según tu configuración.
    const newDoc = await addDoc(collection(this.db, 'documentos'), {
      content: '',  // contenido inicial vacío
      created: new Date(),
      // ... cualquier otro metadato que necesites
    });
    return newDoc.id;
  }
  

  async sendMessage() {

    const username = await this.authService.getUsername();
    const userColor = await this.authService.getUserColor();  // Asumiendo que has añadido una función para obtener el color en authService
    
    if (this.newMessage.trim() == "/CreateEditor") {
      const docId = await this.createEditorDocument();
      // Envía un mensaje especial que será interpretado como un enlace al editor
      this.addMessageToFirestore({
        type: 'editor-link',
        documentId: docId,
        grupoId: this.grupoId, 
        username: username || 'Anonimo',
        // ... otros campos necesarios
      });
    } else {
    
    if ((this.newMessage.trim().length > 0 || this.fileURL) && username) {
        const messageData = {
            text: this.newMessage,
            fileURL: this.fileURL || null,
            fileType: this.fileType || null,
            timestamp: new Date(),
            username: username || 'Anonimo',
            grupoId: this.grupoId,
            color: userColor  // Añadiendo el color del chat aquí
        };
        console.log(userColor);
        this.addMessageToFirestore(messageData);
    }
    // Limpiar la URL del archivo y el tipo de archivo después de enviar
    this.fileURL = null;
    this.fileType = null;
    }
  }



  loadMessages() {
    if (!this.grupoId) {
      console.error('No se proporcionó un ID de grupo');
      return;
    }
  
    const messagesRef = collection(this.db, 'messages');
    const q = query(messagesRef, where('grupoId', '==', this.grupoId), orderBy('timestamp'));
  
    onSnapshot(q, (querySnapshot) => {
      console.log("Cambios en el documento:", querySnapshot.docChanges());  // Nuevo log
      querySnapshot.docChanges().forEach(change => {
          console.log(change.type);
          if (change.type === "added" && !this.messageIds[change.doc.id]) {
              const messageData = change.doc.data();
              console.log(change.type);
              // Si el color del mensaje es uno de los colores por defecto, reemplazarlo
              // con el color predeterminado basado en el tema actual.
              if (this.isDefaultMessageColor(messageData["color"])) {
                  messageData["color"] = this.authService.getDefaultChatColorForTheme();
                  console.log(messageData["color"]);
              }
              console.log("Nuevo mensaje agregado:", messageData); 
              this.messages.push(messageData);
              this.messageIds[change.doc.id] = true;
              this.cdRef.markForCheck();
              this.cdRef.detectChanges();  // Forza una detección de cambios

          }
      });
    });
  }
  
  isDefaultMessageColor(color: string): boolean {
      return color === '#FFFFFF' || color === '#000000' || color === '#33FF33';
  }
  


  
  isYoutubeLink(text: string): boolean {
    const youtubeRegex = /^(https?\:\/\/)?(www\.)?(youtube\.com|youtu\.?be)\/.+$/;
    return youtubeRegex.test(text);
  }

  getYouTubeEmbedUrl(text: string): SafeResourceUrl {
    const videoId = this.getYouTubeVideoID(text);
    const embedUrl = `https://www.youtube.com/embed/${videoId}?rel=0`; // Añade ?rel=0 al final
    return this.sanitizer.bypassSecurityTrustResourceUrl(embedUrl);
  }

  getYouTubeVideoID(url: string): string {
    let id: string = '';
    const splitUrl = url.replace(/(>|<)/gi,'').split(/(vi\/|v=|\/v\/|youtu\.be\/|\/embed\/)/);
    if(splitUrl[2] !== undefined) {
        const tempId = splitUrl[2].split(/[^0-9a-z_\-]/i);
        id = tempId[0];
    } else {
        id = splitUrl.join();
    }
    return id;
  }

  

  extractFragments(text: string): MessageFragment[] {
    const codeRegex = /```(.*?)```/gs;
    let match;
    let lastIndex = 0;
    const fragments: MessageFragment[] = [];

    while ((match = codeRegex.exec(text)) !== null) {
        // Añadir fragmento de texto antes del bloque de código, si lo hay
        if (match.index !== lastIndex) {
            fragments.push({
                type: 'text',
                content: text.substring(lastIndex, match.index)
            });
        }

        // Añadir fragmento de código
        fragments.push({
            type: 'code',
            content: match[1].trim()
        });

        lastIndex = match.index + match[0].length;
    }

    // Añadir cualquier fragmento de texto restante después del último bloque de código
    if (lastIndex < text.length) {
        fragments.push({
            type: 'text',
            content: text.substring(lastIndex)
        });
    }

    return fragments;
  }


  isCodeBlock(text: string): boolean {
    return text.startsWith('```') && text.endsWith('```');
  }

  extractCode(text: string): string {
      if (this.isCodeBlock(text)) {
          return text.substring(3, text.length - 3).trim();
      }
      return text;
  }

  openEditor(documentId: string) {
    // En chat.page.ts o donde sea que llames al editor
    const username = this.authService.getUsername();
    this.router.navigate(['/editor', documentId], {
      queryParams: { grupoId: this.grupoId, username: username }
    });
  }
  

  Volver() {
    this.router.navigate(['/grupos']);
  }
  
}


import { Component, OnInit, ViewChild, ChangeDetectionStrategy, ChangeDetectorRef } from '@angular/core';
import { Router, ActivatedRoute } from '@angular/router';
import { getAuth, signOut } from 'firebase/auth';
import { getFirestore, collection, doc, getDoc, addDoc, query, where, onSnapshot, orderBy } from 'firebase/firestore';
import { AuthService } from 'src/app/auth.service';
import { IonContent } from '@ionic/angular';
import { ref, uploadBytesResumable, getDownloadURL } from 'firebase/storage';
import { getStorage } from 'firebase/storage';
import { DomSanitizer, SafeResourceUrl, SafeUrl } from '@angular/platform-browser';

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
    private authService: AuthService,
    private router: Router,
    private activatedRoute: ActivatedRoute,
    private sanitizer: DomSanitizer,
    private cdRef: ChangeDetectorRef
  ) {
    this.db = getFirestore();
  }

  ngOnInit() {
    this.grupoId = this.activatedRoute.snapshot.paramMap.get('grupoId')!;
    this.loadGroupNameAndCode();
    this.loadMessages();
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

  async onFileSelected(event: any) {
    const input = event.target as HTMLInputElement;
    if (input.files && input.files[0]) {
      const file = input.files[0];
      this.uploadFile(file);
    }
  }

  async uploadFile(file: File) {
    const storage = getStorage();
    
    const { detectedFileType, fileCategory } = this.determineFileTypeAndCategory(file);
    
    this.fileType = detectedFileType;

    const uniqueFileName = `${new Date().toISOString()}-${file.name}`;

    const storageRef = ref(storage, `${fileCategory}/` + uniqueFileName);

    const uploadTask = uploadBytesResumable(storageRef, file);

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
        this.uploadingFile = false; // Al finalizar la carga
      }
    );
  }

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

  

  private scrollToBottom(): void {
    setTimeout(() => {
      this.content.scrollToBottom(100);
    }, 500);
  }

  // Cargar mensajes de Firestore
  private async addMessageToFirestore(data: any) {
    try {
      const messagesRef = collection(this.db, 'messages');
      await addDoc(messagesRef, data);
      this.newMessage = '';
      this.fileURL = null;
      this.fileType = null;
      this.scrollToBottom();
    } catch (error) {
      console.error("Error al enviar mensaje: ", error);
    }
  }

  async sendMessage() {
    const username = await this.authService.getUsername();
    const userColor = await this.authService.getUserColor();  // Asumiendo que has añadido una función para obtener el color en authService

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



  loadMessages() {
    if (!this.grupoId) {
      console.error('No se proporcionó un ID de grupo');
      return;
    }
  
    const messagesRef = collection(this.db, 'messages');
    const q = query(messagesRef, where('grupoId', '==', this.grupoId), orderBy('timestamp'));
  
    onSnapshot(q, (querySnapshot) => {
      querySnapshot.docChanges().forEach(change => {
          if (change.type === "added" && !this.messageIds[change.doc.id]) {
              const messageData = change.doc.data();
              
              // Si el color del mensaje es uno de los colores por defecto, reemplazarlo
              // con el color predeterminado basado en el tema actual.
              if (this.isDefaultMessageColor(messageData["color"])) {
                  messageData["color"] = this.authService.getDefaultChatColorForTheme();
                  console.log(messageData["color"]);
              }
  
              this.messages.push(messageData);
              this.messageIds[change.doc.id] = true;
              this.cdRef.markForCheck();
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



  Volver() {
    this.router.navigate(['/grupos']);
  }
  
}


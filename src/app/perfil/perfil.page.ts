import { Component, OnInit } from '@angular/core';
import { AuthService } from 'src/app/auth.service';
import { getFirestore, doc, updateDoc, getDoc } from 'firebase/firestore';
import { ThemeService } from '../theme.service';
import { NavController } from '@ionic/angular';
import { getStorage, ref, uploadBytesResumable, getDownloadURL } from 'firebase/storage';
import { FontService } from '../font-service.service';
@Component({
  selector: 'app-perfil',
  templateUrl: './perfil.page.html',
  styleUrls: ['./perfil.page.scss'],
})
export class PerfilPage implements OnInit {

  username: string = '';
  chatColor: string = '#FFFFFF';
  pageTheme: string = 'dark';
  private db = getFirestore();
  private userId!: string;

  constructor(
    private authService: AuthService,
    private themeService: ThemeService,
    private navCtrl: NavController,
    private fontService: FontService
  ) { }

  ngOnInit() {
    this.userId = this.authService.currentUserId() || '';
    this.loadUserProfile();
    this.themeService.loadInitialTheme();
  }

  navigateToGroups() {
    this.navCtrl.navigateBack('/grupos');
  }  

  async loadUserProfile() {
    console.log("user: " + this.userId);
    const userDocRef = doc(this.db, 'users', this.userId);
    const docSnapshot = await getDoc(userDocRef);
    if (docSnapshot.exists()) {
      const userData = docSnapshot.data();
      
      if (userData) {
        this.username = userData["username"];
        this.chatColor = userData["color"] || this.authService.getDefaultChatColorForTheme;
        console.log(this.chatColor);
        this.pageTheme = userData["themeColor"];
      }
      this.authService.setUserColor(this.chatColor);
    }
  }

  async updateProfile() {
    console.log(this.pageTheme);
    console.log(this.userId);
    if (!this.userId) {
      console.error('No se puede actualizar el perfil porque userId no está definido.');
      return;
    }
    const userDocRef = doc(this.db, 'users', this.userId);
    await updateDoc(userDocRef, {
      username: this.username,
      color: this.chatColor,
      themeColor: this.pageTheme,
    });    
    console.log(this.chatColor);
    this.themeService.setTheme(this.pageTheme);
    console.log(this.pageTheme);
  }
}


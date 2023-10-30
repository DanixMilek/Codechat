import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';
import { PerfilPageModule } from './perfil/perfil.module';
import { AuthGuard } from './auth-guard.service';

const routes: Routes = [
  {
    path: '',  // Ruta vacía
    redirectTo: 'splashscreen',  // Redirige a la página de login
    pathMatch: 'full'  // Esto asegura que solo redirija cuando la ruta es una cadena vacía completa
  },
  {
    path: 'login',  // Ruta de login
    loadChildren: () => import('./login/login.module').then(m => m.LoginPageModule)  
    // Usa carga perezosa (lazy loading) para cargar el módulo de login
  },
  {
    path: 'register',  // Ruta de registro
    loadChildren: () => import('./register/register.module').then(m => m.RegisterPageModule) 
    // Usa carga perezosa (lazy loading) para cargar el módulo de registro
  },
  {
    path: 'chat/:grupoId',  // Nota el ':grupoId' como un parámetro de ruta.
    loadChildren: () => import('./chat/chat.module').then(m => m.ChatPageModule) 
    ,canActivate: [AuthGuard]
  },
  {
    path: 'grupos',
    loadChildren: () => import('./grupos/grupos.module').then( m => m.GruposPageModule)
    ,canActivate: [AuthGuard]
  },
  {
    path: 'perfil',
    loadChildren: () => import('./perfil/perfil.module').then( m => m.PerfilPageModule),
    canActivate: [AuthGuard]
  },
  {
    path: 'editor/:documentId',  // Añade el segmento :documentId
    loadChildren: () => import('./editor/editor.module').then(m => m.EditorPageModule),
    canActivate: [AuthGuard]
  },   {
    path: 'splashscreen',
    loadChildren: () => import('./splashscreen/splashscreen.module').then( m => m.SplashscreenPageModule)
  }
 
];

@NgModule({
  imports: [RouterModule.forRoot(routes)],
  exports: [RouterModule]
})
export class AppRoutingModule { }

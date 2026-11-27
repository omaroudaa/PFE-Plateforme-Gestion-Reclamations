import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { JwtHelperService } from '@auth0/angular-jwt';

type Role = 'ADMIN' | 'AGENT';

@Injectable({
  providedIn: 'root',
})

export class AuthService {

  url="http://localhost:8082/api";
  
  constructor(
    private http:HttpClient ,
    private jwt: JwtHelperService
  ){}

  // Envoi OTP client
  login(client: any) {

    return this.http.post(
      this.url + "/client/auth/send-otp",
      client,
      {
        responseType: 'text'
      }
    );
  }

  // Vérification OTP client
  verifyotp(data: any) {

    return this.http.post<any>(
      this.url + "/client/auth/verify-otp",
      data
    );
  }

  // Authentification utilisateur
  connect(user:any){

    return this.http.post<any>(
      this.url+"/user/authenticate",
      user
    );
  }

  // Envoi OTP agent
  sendAgentOtp(user:any) {

    return this.http.post(
      this.url + "/agent/auth/send-otp",
      user,
      {
        responseType: 'text'
      }
    );
  }

  // Vérification OTP agent
  verifyAgentOtp(data: any) {

    return this.http.post<any>(
      this.url + "/agent/auth/verify-otp",
      data
    );
  }

  // Génération token admin
  AdminGetToken(user : any){

    return this.http.post(
      this.url+"/admin/auth/send-token",
      user
    )
  }

  // Récupération du token
  getToken():string | null{

    return localStorage.getItem('token');
  }

  // Déconnexion utilisateur
  logout(){

    localStorage.removeItem('token');
  }

  // Vérification connexion utilisateur
  isLoggedIn(): boolean {

    return !!this.getToken();
  }

  // Récupération du rôle utilisateur
  getRole() : Role | null{

    const token =this.getToken();

    if(!token) {
      return null
    }

    const decoded : any = this.jwt.decodeToken(token);

    return decoded?.role || null;
  }
  
  // Vérification super admin
  isSuperAdmin(): boolean {

    const token = this.getToken();

    if (!token) {
      return false;
    }

    const decoded: any = this.jwt.decodeToken(token);

    return decoded?.is_super === true;
  }

  // Récupération du type agent
  getAgentType(): string | null {

    const token = this.getToken();

    if (!token) {
      return null;
    }

    const decoded: any = this.jwt.decodeToken(token);

    return decoded?.agentType || null;
  }

  // Récupération du service agent
  getAgentService(): string | null {

    const token = this.getToken();

    if (!token) {
      return null;
    }

    const decoded: any = this.jwt.decodeToken(token);

    return decoded?.service || null;
  }
}
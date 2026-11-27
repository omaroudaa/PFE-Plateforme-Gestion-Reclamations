import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';
import { Subject } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class ClientService {
  url ='http://localhost:8082/api/client';
  constructor(private http:HttpClient){}
  reclamate(rec: any) {
  return this.http.post(this.url + '/reclamate', rec, {
    responseType: 'text'  
  });
  }
  
  getReclamation(reference: string){
  return this.http.get(`${this.url}/getReclamation/${reference}`);
  }

  getHistory(numero: Number){
  return this.http.get(`${this.url}/${numero}/history`);
  }
  private refreshHistory = new Subject<void>();
  refreshHistory$ = this.refreshHistory.asObservable();

  notifyHistoryUpdate(){
    this.refreshHistory.next();
  }
  deleteReclamation(reference: string){
  return this.http.delete(`${this.url}/${reference}/delete-reclamation`);
  }
  updateReclamation(reference  :string , data :any){
  return this.http.put(`${this.url}/${reference}/update-reclamation`,data);
  }
  getProfile(numero : Number){
    return this.http.get(`${this.url}/${numero}/getProfile`);
  }
  updateProfile(numero : Number , data:any){
    return this.http.put(`${this.url}/${numero}/update-profile`,data);
  }
  getStats(numero : number){
    return this.http.get<string[]>(`${this.url}/${numero}/stats`);
  }
  chat(msg: string) {
  return this.http.post<any>('http://localhost:5006/chatbot', {
    message: msg
  });
  }
  reset() {
  return this.http.post('http://localhost:5006/reset', {});
  }
 
}

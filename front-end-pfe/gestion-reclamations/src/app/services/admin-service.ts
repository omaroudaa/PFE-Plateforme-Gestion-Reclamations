import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class AdminService {
  url ='http://localhost:8082/api/admin';
  constructor(private http:HttpClient) {}
  getProfile(email : string){
    return this.http.get(`${this.url}/${email}/getProfile`);
  }

  updateProfile(email : String , data:any){
    return this.http.put(`${this.url}/${email}/update-profile`,data);
  }
  Getstats(){
    return this.http.get(`${this.url}/getStats`);
  }
  GetAcountStats(){
    return this.http.get(`${this.url}/AcountStats`);  
  }
  GetAgentsStats(){
    return this.http.get(`${this.url}/AgentsStats`); 
  }
  GetClients(){
    return this.http.get(`${this.url}/GetClients`);  
  }
  
  CreateClient(data : any){
    return this.http.post(`${this.url}/createClient`,data);
  }
 
  UpdateClient( numero : Number , data:any){
    return this.http.put(`${this.url}/${numero}/updateClient`,data);
  }

  DeleteClient( numero : Number){
    return this.http.delete(`${this.url}/${numero}/deleteClient` , {
    responseType: 'text'
  });
  }
  GetAgents(){
    return this.http.get(`${this.url}/GetAgents`);  
  }
  CreateAgent(data : any){
    return this.http.post(`${this.url}/createAgent`,data);
  }
 
  UpdateAgent( id : string , data:any){
    return this.http.put(`${this.url}/${id}/updateAgent`,data);
  }

  DeleteAgent(id: string) {
  return this.http.delete(`${this.url}/${id}/deleteAgent`, {
    responseType: 'text'
  });
  }
  GetAdmins(){
    return this.http.get(`${this.url}/GetAdmins`);  
  }
  CreateAdmin(data : any){
    return this.http.post(`${this.url}/createAdmin`,data);
  }
 
  UpdateAdmin( id : string , data:any){
    return this.http.put(`${this.url}/${id}/updateAdmin`,data);
  }

  DeleteAdmin(id: string) {
  return this.http.delete(`${this.url}/${id}/deleteAdmin`, {
    responseType: 'text'
  });
  }

  getGlobalLineStats(startDate: string, endDate: string) {
  return this.http.get<any[]>(
    `${this.url}/stats/line?startDate=${startDate}&endDate=${endDate}`
  );
  }
  GetGlobalBarStats(){
    return this.http.get<any[]>(`${this.url}/stats/bar`);
  }

  getDonutStats() {
     return this.http.get<any>(`${this.url}/stats/donut`);
  }
  getClientAdressesStats(){
    return this.http.get<any>(`${this.url}/stats/donut-address`);
  }
  getLogs() {
  return this.http.get<any[]>(`${this.url}/audit/logs`);
  }
}

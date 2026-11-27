import { HttpClient } from '@angular/common/http';
import { Injectable } from '@angular/core';

// Interface pour les interactions de la timeline
export interface InteractionResponse {
  id: number;
  message: string;
  date: string;
  auteurType: 'MANAGER' | 'TECHNICIEN' | 'COMMERCIAL';
  eventType: 'COMMENTAIRE' | 'ORIENTATION' | 'RETOUR_MANAGER';
  auteurNom: string;
  auteurEmail: string;
  referenceReclamation: string;
}

@Injectable({
  providedIn: 'root',
})
export class AgentService {

  url = 'http://localhost:8082/api/agent';

  constructor(private http: HttpClient) {}

  // ── Profil ────────────────────────────────────────────────
  getProfile(email: string) {
    return this.http.get(`${this.url}/${email}/getProfile`);
  }

  updateProfile(email: string, data: any) {
    return this.http.put(`${this.url}/${email}/update-profile`, data);
  }

  // ── Réclamations ──────────────────────────────────────────
  getStatus(email: string) {
    return this.http.get<string[]>(`${this.url}/${email}/status`);
  }

  getReclamations(email: string) {
    return this.http.get<any[]>(`${this.url}/${email}/getAssignedReclamations`);
  }

  AgentUpdateReclamation(reference: string, data: any) {
    return this.http.put(`${this.url}/${reference}/update-reclamation`, data);
  }

  AgentDeleteReclamation(reference: string) {
    return this.http.delete(`${this.url}/${reference}/delete-reclamation`);
  }

  // ── Stats ─────────────────────────────────────────────────
  AgentGetStas(id: string) {
    return this.http.get<any[]>(`${this.url}/${id}/getStats`);
  }

  getLineStats(agentId: string, startDate: string, endDate: string) {
    return this.http.get<any[]>(
      `${this.url}/stats/line?agentId=${agentId}&startDate=${startDate}&endDate=${endDate}`
    );
  }

  // ── Orientation ───────────────────────────────────────────

  // Récupère les agents du service du manager avec leur charge de travail
  getAgentTeam(email: string) {
    return this.http.get<any[]>(`${this.url}/${email}/getServiceAgents`);
  }

  // Oriente une réclamation vers un agent avec un motif obligatoire
  // Le motif devient l'interaction ORIENTATION dans la timeline
  orienterReclamation(reference: string, agentEmail: string, motif: string) {
    return this.http.put(
      `${this.url}/${reference}/orienter?agentEmail=${encodeURIComponent(agentEmail)}&motif=${encodeURIComponent(motif)}`,
      {}
    );
  }

  // ── Retour au Manager ─────────────────────────────────────

  // L'agent retourne la réclamation au manager avec un motif obligatoire
  // Le motif devient l'interaction RETOUR_MANAGER dans la timeline
  retournerAuManager(reference: string, motif: string) {
    return this.http.put(
      `${this.url}/${reference}/retourner-manager?motif=${encodeURIComponent(motif)}`,
      {}
    );
  }

  // ── Interactions / Timeline ───────────────────────────────

  // Récupère l'historique complet des échanges d'une réclamation
  getInteractions(reference: string) {
    return this.http.get<InteractionResponse[]>(`${this.url}/${reference}/interactions`);
  }
  getAllInteractions(email : string){
    return this.http.get<InteractionResponse[]>(`${this.url}/${email}/all-interactions`);

  }
}
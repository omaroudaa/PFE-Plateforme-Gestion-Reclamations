import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { ClientService } from '../../services/client-service';
import { AgentService } from '../../services/agent-service';

@Component({
  selector: 'app-AgentProfile',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './agent-profile.html',
  styleUrls: ['./agent-profile.css']
})
export class AgentProfile implements OnInit {

  // ── Données du profil agent chargé depuis l'API
  agent: any = {};

  // ── Copie temporaire du profil en cours de modification dans le modal
  selectedAgent: any = null;

  // ── Contrôle l'affichage du modal d'édition
  showEditModal = false;

  // ── Injection du service agent et du détecteur de changements
  constructor(private service: AgentService, private cdr: ChangeDetectorRef) {}

  // ── Initialisation : charger le profil dès l'ouverture du composant
  ngOnInit(): void {
    this.loadProfile();
  }

  // ── Récupérer le profil agent via l'email stocké en localStorage
  loadProfile() {
    const email = localStorage.getItem("email");
    if (!email) return;

    this.service.getProfile(email).subscribe({
      next: (data: any) => {
        this.agent = data;
        this.cdr.detectChanges();
      },
      error: (err) => console.error(err)
    });
  }

  // ── Ouvrir le modal d'édition avec une copie isolée du profil actuel
  // La copie évite de modifier directement agent avant validation
  openEditModal() {
    this.selectedAgent = { ...this.agent };
    this.showEditModal = true;
  }

  // ── Fermer le modal et réinitialiser la copie temporaire
  closeModal() {
    this.showEditModal = false;
    this.selectedAgent = null;
  }

  // ── Envoyer les modifications du profil à l'API et mettre à jour la vue
  saveProfile() {

    // Construire le corps de la requête avec les nouvelles valeurs et les mots de passe
    const body = {
      nom:              this.selectedAgent.nom,
      prenom:           this.selectedAgent.prenom,
      cin:              this.selectedAgent.cin,
      email:            this.selectedAgent.email,
      service_Concerne: this.selectedAgent.service_Concerne,
      oldPassword:      this.selectedAgent.oldPassword,
      newPassword:      this.selectedAgent.newPassword
    };

    this.service.updateProfile(this.agent.email, body).subscribe({
      next: (res: any) => {
        // Fusionner les modifications dans l'objet agent principal
        this.agent = { ...this.agent, ...body };
        this.closeModal();
        this.cdr.detectChanges();
      },
      error: (err) => console.error(err)
    });
  }
}
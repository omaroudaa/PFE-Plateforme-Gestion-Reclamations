import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { CommonModule } from '@angular/common';
import { AdminService } from '../../services/admin-service';

@Component({
  selector: 'app-admin-profile',
  imports: [CommonModule, FormsModule],
  templateUrl: './admin-profile.html',
  styleUrl: './admin-profile.css',
})
export class AdminProfile implements OnInit {

  // ── Données du profil admin chargé depuis l'API
  admin: any = {};

  // ── Copie temporaire du profil en cours de modification dans le modal
  selectedAdmin: any = null;

  // ── Contrôle l'affichage du modal d'édition
  showEditModal = false;

  // ── Champs dédiés au changement de mot de passe
  oldPassword: string = '';
  newPassword: string = '';

  // ── Injection du service admin et du détecteur de changements
  constructor(private service: AdminService, private cdr: ChangeDetectorRef) {}

  // ── Initialisation : charger le profil dès l'ouverture du composant
  ngOnInit(): void {
    this.loadProfile();
  }

  // ── Récupérer le profil admin via l'email stocké en localStorage
  loadProfile() {
    const email = localStorage.getItem("email");
    if (!email) return;

    this.service.getProfile(email).subscribe({
      next: (data: any) => {
        this.admin = data;
        this.cdr.detectChanges();
      },
      error: (err) => console.error(err)
    });
  }

  // ── Ouvrir le modal d'édition avec une copie isolée du profil actuel
  // La copie évite de modifier directement admin avant validation
  openEditModal() {
    this.selectedAdmin = { ...this.admin };
    this.oldPassword = '';
    this.newPassword = '';
    this.showEditModal = true;
  }

  // ── Fermer le modal et réinitialiser tous les champs temporaires
  closeModal() {
    this.showEditModal = false;
    this.selectedAdmin = null;
    this.oldPassword = '';
    this.newPassword = '';
  }

  // ── Envoyer les modifications du profil à l'API et mettre à jour la vue
  saveProfile() {

    // Construire le corps de la requête avec les nouvelles valeurs et les mots de passe
    const body = {
      nom: this.selectedAdmin.nom,
      prenom: this.selectedAdmin.prenom,
      cin: this.selectedAdmin.cin,
      email: this.selectedAdmin.email,
      service_Concerne: this.selectedAdmin.service_concerne,
      oldPassword: this.oldPassword,
      newPassword: this.newPassword
    };

    this.service.updateProfile(this.admin.email, body).subscribe({
      next: (res: any) => {
        // Fusionner les modifications dans l'objet admin principal
        this.admin = { ...this.admin, ...this.selectedAdmin };
        this.closeModal();
        this.cdr.detectChanges();
      },
      error: (err) => {
        // Informer l'utilisateur si le mot de passe est incorrect ou les champs invalides
        console.error(err);
        alert("Erreur : ancien mot de passe incorrect ou champ mal rempli.");
      }
    });
  }
}
import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import Swal from 'sweetalert2';
import { AdminService } from '../../services/admin-service';

// ── Type représentant les statuts possibles d'un compte administrateur
type AccountStatus = 'ACTIF' | 'SUSPENDU';

@Component({
  selector: 'app-gestion-admins',
  imports: [CommonModule, FormsModule],
  templateUrl: './gestion-admins.html',
  styleUrl: './gestion-admins.css',
})
export class GestionAdmins implements OnInit {

  // ── Liste complète des administrateurs chargés depuis l'API
  admins: any[] = [];

  // ── Injection du service admin et du détecteur de changements
  constructor(private service: AdminService, private cdr: ChangeDetectorRef) {}

  // ── Initialisation : charger la liste des admins au démarrage
  ngOnInit(): void {
    this.loadAdmins();
  }

  // ── Récupérer tous les administrateurs depuis l'API
  loadAdmins() {
    this.service.GetAdmins().subscribe({
      next: (res: any) => {
        this.admins = res || [];
        this.cdr.detectChanges();
      },
      error: (err) => console.error(err)
    });
  }

  // ════════════════════════════════════════════════════════
  // FILTRES : recherche textuelle et filtre par statut
  // ════════════════════════════════════════════════════════

  // ── Texte saisi dans la barre de recherche
  qAdmins = '';

  // ── Statut sélectionné pour filtrer (TOUS par défaut)
  adminStatus: 'TOUS' | AccountStatus = 'TOUS';

  // ── Retourner la liste filtrée selon la recherche et le statut
  get filteredAdmins(): any[] {
    const q = this.qAdmins.trim().toLowerCase();
    return this.admins.filter(a => {
      const fullName = `${a.nom ?? ''} ${a.prenom ?? ''}`.toLowerCase();

      // Vérifier si l'admin correspond à la recherche (nom, email ou CIN)
      const matchQ =
        !q ||
        fullName.includes(q) ||
        (a.email ?? '').toLowerCase().includes(q) ||
        (a.cin ?? '').toString().includes(q);

      // Vérifier si le statut correspond au filtre sélectionné
      const matchS =
        this.adminStatus === 'TOUS' ||
        a.statut === this.adminStatus;

      return matchQ && matchS;
    });
  }

  // ════════════════════════════════════════════════════════
  // MODAL : ouverture, initialisation du formulaire, fermeture
  // ════════════════════════════════════════════════════════

  // ── Contrôle la visibilité du modal création/édition
  adminModalOpen = false;

  // ── Admin en cours d'édition (null = mode création)
  editingAdmin: any = null;

  // ── Données du formulaire liées au template
  adminForm: any = {};

  // ── Ouvrir le modal en mode création avec des valeurs par défaut
  openCreateAdmin(): void {
    this.editingAdmin = null;
    this.adminForm = { statut: 'ACTIF', is_super: false };
    this.adminModalOpen = true;
  }

  // ── Ouvrir le modal en mode édition avec une copie des données de l'admin
  openEditAdmin(a: any): void {
    this.editingAdmin = a;
    this.adminForm = { ...a };
    this.adminModalOpen = true;
  }

  // ── Fermer le modal et réinitialiser le formulaire et l'admin sélectionné
  closeModal(): void {
    this.adminModalOpen = false;
    this.editingAdmin = null;
    this.adminForm = {};
  }

  // ════════════════════════════════════════════════════════
  // CRUD : créer, modifier, supprimer un administrateur
  // ════════════════════════════════════════════════════════

  // ── Créer un nouvel admin et l'ajouter en tête de liste
  createAdmin() {
    this.service.CreateAdmin(this.adminForm).subscribe({
      next: (newAdmin: any) => {
        this.admins = [newAdmin, ...this.admins];
        this.closeModal();
        this.cdr.detectChanges();
        Swal.fire({
          icon: 'success',
          title: 'Administrateur créé',
          text: `${newAdmin.nom} ${newAdmin.prenom}`
        });
      },
      error: (err) => {
        console.error(err);
        Swal.fire({ icon: 'error', title: 'Erreur', text: err.error });
      }
    });
  }

  // ── Mettre à jour l'admin édité et remplacer son entrée dans la liste locale
  updateAdmin(): void {
    this.service.UpdateAdmin(this.adminForm.id, this.adminForm).subscribe({
      next: (updatedAdmin: any) => {
        // Remplacer uniquement l'admin modifié dans le tableau sans recharger tout
        this.admins = this.admins.map(a =>
          a.id === updatedAdmin.id ? updatedAdmin : a
        );
        this.closeModal();
        this.cdr.detectChanges();
        Swal.fire({ icon: 'success', title: 'Administrateur mis à jour' });
      },
      error: (err) => {
        console.error(err);
        Swal.fire('Erreur', 'Mise à jour échouée', 'error');
      }
    });
  }

  // ── Demander confirmation puis supprimer l'admin et le retirer de la liste
  deleteAdmin(a: any): void {
    Swal.fire({
      title: 'Supprimer ?',
      text: `${a.nom} ${a.prenom}`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Oui'
    }).then(res => {
      if (!res.isConfirmed) return;
      this.service.DeleteAdmin(a.id).subscribe({
        next: () => {
          // Filtrer localement pour éviter un rechargement complet de la liste
          this.admins = this.admins.filter(x => x.id !== a.id);
          this.cdr.detectChanges();
          Swal.fire('Supprimé', '', 'success');
        },
        error: (err) => {
          console.error(err);
          Swal.fire('Erreur', 'Suppression échouée', 'error');
        }
      });
    });
  }
}
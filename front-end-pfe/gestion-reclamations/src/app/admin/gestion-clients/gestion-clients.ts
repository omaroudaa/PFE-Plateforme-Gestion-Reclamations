import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import Swal from 'sweetalert2';
import { AdminService } from '../../services/admin-service';

// ── Type représentant les statuts possibles d'un compte client
type AccountStatus = 'ACTIF' | 'SUSPENDUE';

@Component({
  selector: 'app-gestion-clients',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './gestion-clients.html',
  styleUrl: './gestion-clients.css',
})
export class GestionClients implements OnInit {

  // ── Liste complète des clients chargés depuis l'API
  clients: any[] = [];

  // ── Injection du service admin et du détecteur de changements
  constructor(private service: AdminService, private cdr: ChangeDetectorRef) {}

  // ── Initialisation : charger la liste des clients au démarrage
  ngOnInit(): void {
    this.loadClients();
  }

  // ── Récupérer tous les clients depuis l'API
  loadClients(): void {
    this.service.GetClients().subscribe({
      next: (res: any) => {
        this.clients = res || [];
        this.cdr.detectChanges();
      },
      error: (err) => console.error('Erreur chargement clients :', err)
    });
  }

  // ════════════════════════════════════════════════════════
  // FILTRES : recherche textuelle et filtre par statut
  // ════════════════════════════════════════════════════════

  // ── Texte saisi dans la barre de recherche
  qClients = '';

  // ── Filtre par statut du compte (TOUS par défaut)
  clientStatus: 'TOUS' | AccountStatus = 'TOUS';

  // ── Retourner la liste filtrée selon la recherche et le statut
  // La recherche porte sur le nom, l'email, le CIN et le numéro de contrat
  get filteredClients(): any[] {
    const q = this.qClients.trim().toLowerCase();

    return this.clients.filter(c => {
      const fullName = `${c.nom ?? ''} ${c.prenom ?? ''}`.toLowerCase();

      // Vérifier si le client correspond à la recherche (nom, email, CIN ou numéro)
      const matchQ =
        !q ||
        fullName.includes(q) ||
        (c.email  ?? '').toLowerCase().includes(q) ||
        (c.cin    ?? '').toString().includes(q) ||
        (c.numero ?? '').toString().includes(q);

      // Vérifier si le statut correspond au filtre sélectionné
      const matchS =
        this.clientStatus === 'TOUS' ||
        c.statut === this.clientStatus;

      return matchQ && matchS;
    });
  }

  // ════════════════════════════════════════════════════════
  // MODAL : ouverture, initialisation du formulaire, fermeture
  // ════════════════════════════════════════════════════════

  // ── Contrôle la visibilité du modal création/édition
  clientModalOpen = false;

  // ── Client en cours d'édition (null = mode création)
  editingClient: any = null;

  // ── Données du formulaire liées au template
  clientForm: any = {};

  // ── Ouvrir le modal en mode création avec statut ACTIF par défaut
  openCreateClient(): void {
    this.editingClient   = null;
    this.clientForm      = { statut: 'ACTIF' };
    this.clientModalOpen = true;
    this.cdr.detectChanges();
  }

  // ── Ouvrir le modal en mode édition avec une copie des données du client
  openEditClient(c: any): void {
    this.editingClient   = c;
    this.clientForm      = { ...c };
    this.clientModalOpen = true;
    this.cdr.detectChanges();
  }

  // ── Fermer le modal et réinitialiser le formulaire et le client sélectionné
  closeModal(): void {
    this.clientModalOpen = false;
    this.editingClient   = null;
    this.clientForm      = {};
  }

  // ── Fermer le modal en cliquant sur le fond (backdrop)
  onBackdropClick(event: MouseEvent): void {
    this.closeModal();
  }

  // ════════════════════════════════════════════════════════
  // CRUD : créer, modifier, supprimer un client
  // ════════════════════════════════════════════════════════

  // ── Créer un nouveau client et l'ajouter en fin de liste
  createClient(): void {
    this.service.CreateClient(this.clientForm).subscribe({
      next: (newClient: any) => {
        // Ajout en fin de liste (contrairement aux agents/admins ajoutés en tête)
        this.clients = [...this.clients, newClient];
        this.closeModal();
        this.cdr.detectChanges();
        Swal.fire({
          icon: 'success',
          title: 'Client créé',
          text: `${newClient.nom} ${newClient.prenom} a été ajouté avec succès.`
        });
      },
      error: (err) => {
        console.error(err);
        Swal.fire({ icon: 'error', title: 'Erreur', text: err.error });
      }
    });
  }

  // ── Mettre à jour le client édité en utilisant son numéro de contrat comme identifiant
  updateClient(): void {
    this.service.UpdateClient(this.clientForm.numero, this.clientForm).subscribe({
      next: (updatedClient: any) => {
        // Remplacer uniquement le client modifié sans recharger toute la liste
        this.clients = this.clients.map(c =>
          c.numero === updatedClient.numero ? updatedClient : c
        );
        this.closeModal();
        this.cdr.detectChanges();
        Swal.fire({
          icon: 'success',
          title: 'Client mis à jour',
          text: `${updatedClient.nom} ${updatedClient.prenom} a été modifié avec succès.`
        });
      },
      error: (err) => {
        console.error('Erreur mise à jour client :', err);
        Swal.fire({ icon: 'error', title: 'Erreur', text: 'La mise à jour du client a échoué.' });
      }
    });
  }

  // ── Demander confirmation puis supprimer le client et le retirer de la liste
  deleteClient(c: any): void {
    Swal.fire({
      title: 'Supprimer ce client ?',
      text: `${c.nom} ${c.prenom}`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Oui, supprimer',
      cancelButtonText: 'Annuler',
      confirmButtonColor: '#6a4cff',
    }).then(result => {
      if (!result.isConfirmed) return;

      this.service.DeleteClient(c.numero).subscribe({
        next: () => {
          // Filtrer localement par numéro de contrat pour éviter un rechargement complet
          this.clients = this.clients.filter(x => x.numero !== c.numero);
          this.cdr.detectChanges();
          Swal.fire({ icon: 'success', title: 'Supprimé', text: `${c.nom} ${c.prenom} a été supprimé.` });
        },
        error: (err) => {
          console.error('Erreur suppression client :', err);
          Swal.fire({ icon: 'error', title: 'Erreur', text: 'La suppression a échoué.' });
        }
      });
    });
  }
}
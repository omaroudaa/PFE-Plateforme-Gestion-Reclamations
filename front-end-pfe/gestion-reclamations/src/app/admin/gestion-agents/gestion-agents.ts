import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import Swal from 'sweetalert2';
import { AdminService } from '../../services/admin-service';

// ── Type représentant les statuts possibles d'un compte agent
type AccountStatus = 'ACTIF' | 'SUSPENDU';

@Component({
  selector: 'app-gestion-agents',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './gestion-agents.html',
  styleUrl: './gestion-agents.css',
})
export class GestionAgents implements OnInit {

  // ── Liste complète des agents chargés depuis l'API
  agents: any[] = [];

  // ── Injection du service admin et du détecteur de changements
  constructor(private service: AdminService, private cdr: ChangeDetectorRef) {}

  // ── Initialisation : charger la liste des agents au démarrage
  ngOnInit(): void {
    this.loadAgents();
  }

  // ── Récupérer tous les agents depuis l'API
  loadAgents() {
    this.service.GetAgents().subscribe({
      next: (res: any) => {
        this.agents = res || [];
        this.cdr.detectChanges();
      },
      error: (err) => console.error(err)
    });
  }

  // ════════════════════════════════════════════════════════
  // FILTRES : recherche textuelle, statut et service
  // ════════════════════════════════════════════════════════

  // ── Texte saisi dans la barre de recherche
  qAgents = '';

  // ── Filtre par statut du compte (TOUS par défaut)
  agentStatus: 'TOUS' | AccountStatus = 'TOUS';

  // ── Filtre par service concerné (TOUS par défaut)
  agentService: 'TOUS' | string = 'TOUS';

  // ── Retourner la liste filtrée selon les trois critères combinés
  get filteredAgents(): any[] {
    const q = this.qAgents.trim().toLowerCase();

    return this.agents.filter(a => {
      const fullName = `${a.nom ?? ''} ${a.prenom ?? ''}`.toLowerCase();

      // Vérifier si l'agent correspond à la recherche (nom, email ou CIN)
      const matchQ =
        !q ||
        fullName.includes(q) ||
        (a.email ?? '').toLowerCase().includes(q) ||
        (a.cin ?? '').toString().includes(q);

      // Vérifier si le statut correspond au filtre sélectionné
      const matchS =
        this.agentStatus === 'TOUS' ||
        a.statut === this.agentStatus;

      // Vérifier si le service correspond au filtre sélectionné
      const matchSrv =
        this.agentService === 'TOUS' ||
        a.service_concerne === this.agentService;

      return matchQ && matchS && matchSrv;
    });
  }

  // ════════════════════════════════════════════════════════
  // MODAL : ouverture, initialisation du formulaire, fermeture
  // ════════════════════════════════════════════════════════

  // ── Contrôle la visibilité du modal création/édition
  agentModalOpen = false;

  // ── Agent en cours d'édition (null = mode création)
  editingAgent: any = null;

  // ── Données du formulaire liées au template
  agentForm: any = {};

  // ── Ouvrir le modal en mode création avec statut ACTIF par défaut
  openCreateAgent(): void {
    this.editingAgent = null;
    this.agentForm = { statut: 'ACTIF' };
    this.agentModalOpen = true;
  }

  // ── Ouvrir le modal en mode édition avec une copie des données de l'agent
  openEditAgent(a: any): void {
    this.editingAgent = a;
    this.agentForm = { ...a };
    this.agentModalOpen = true;
  }

  // ── Fermer le modal et réinitialiser le formulaire et l'agent sélectionné
  closeModal(): void {
    this.agentModalOpen = false;
    this.editingAgent = null;
    this.agentForm = {};
  }

  // ════════════════════════════════════════════════════════
  // CRUD : créer, modifier, supprimer un agent
  // ════════════════════════════════════════════════════════

  // ── Créer un nouvel agent et l'ajouter en tête de liste
  createAgent(): void {
    this.service.CreateAgent(this.agentForm).subscribe({
      next: (newAgent: any) => {
        this.agents = [newAgent, ...this.agents];
        this.closeModal();
        this.cdr.detectChanges();
        Swal.fire({
          icon: 'success',
          title: 'Agent créé',
          text: `${newAgent.nom} ${newAgent.prenom}`
        });
      },
      error: (err) => {
        console.error(err);
        Swal.fire({ icon: 'error', title: 'Erreur', text: err.error });
      }
    });
  }

  // ── Mettre à jour l'agent édité et remplacer son entrée dans la liste locale
  updateAgent() {
    this.service.UpdateAgent(this.agentForm.id, this.agentForm).subscribe({
      next: (updatedAgent: any) => {
        // Remplacer uniquement l'agent modifié sans recharger toute la liste
        this.agents = this.agents.map(a =>
          a.id === updatedAgent.id ? updatedAgent : a
        );
        this.closeModal();
        this.cdr.detectChanges();
        Swal.fire({ icon: 'success', title: 'Agent mis à jour' });
      },
      error: (err) => {
        console.error(err);
        Swal.fire('Erreur', 'Mise à jour échouée', 'error');
      }
    });
  }

  // ── Demander confirmation puis supprimer l'agent et le retirer de la liste
  deleteAgent(a: any) {
    Swal.fire({
      title: 'Supprimer ?',
      text: `${a.nom} ${a.prenom}`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Oui'
    }).then(res => {
      if (!res.isConfirmed) return;

      this.service.DeleteAgent(a.id).subscribe({
        next: () => {
          // Filtrer localement pour éviter un rechargement complet de la liste
          this.agents = this.agents.filter(x => x.id !== a.id);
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
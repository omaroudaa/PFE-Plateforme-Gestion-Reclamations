import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink, RouterModule } from '@angular/router';
import { AgentService } from '../../services/agent-service';
import Swal from 'sweetalert2';

// ── Types métier pour les statuts, la nature et la priorité d'une réclamation
type Status   = 'ASSIGNE' | 'EN_COUR' | 'RESOLUT' | 'CLOTURE';
type Nature   = 'FIXE' | 'MOBILE';
type Priorite = 'HAUTE' | 'NORMALE';

// ── Structure complète d'une réclamation dans l'historique
export interface Reclamation {
  reference:      string;
  num_concerne:   number | null;
  nature:         Nature;
  categorie:      string;
  statut:         Status;
  priorite:       Priorite;
  date_creation:  Date;
  description:    string;
  commentaire_ag: string | null;
  num_mobile:     number | null;
  nom:            string;
  prenom:         string;
  email:          string;
  adresse:        string;
}

@Component({
  selector: 'app-historique-reclamations',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterModule],
  templateUrl: './historique-reclamations.html',
  styleUrls:  ['./historique-reclamations.css'],
})
export class HistoriqueReclamations implements OnInit {

  // ── Email de l'agent connecté et liste complète des réclamations
  email: string = '';
  reclamations: Reclamation[] = [];

  // ── Réclamation actuellement ouverte dans le modal détails
  selected: Reclamation | null = null;

  // ── Ordre de tri par date (utilisé par le sélecteur rapide ASC/DESC)
  dateSortOrder: 'ASC' | 'DESC' = 'DESC';

  // ════════════════════════════════════════════════════════
  // FILTRES : recherche, nature, catégorie, priorité, statut
  // ════════════════════════════════════════════════════════

  q              = '';
  natureFilter:   'TOUS' | Nature   = 'TOUS';
  categoryFilter: string            = 'TOUS';
  priorityFilter: 'TOUS' | Priorite = 'TOUS';
  statusFilter:   'TOUS' | Status   = 'TOUS';

  // ════════════════════════════════════════════════════════
  // PAGINATION
  // ════════════════════════════════════════════════════════

  // ── Nombre de lignes par page et page courante
  pageSize    = 10;
  currentPage = 1;

  // ════════════════════════════════════════════════════════
  // TRI
  // ════════════════════════════════════════════════════════

  // ── Colonne de tri active et direction (true = croissant)
  sortField: keyof Reclamation = 'date_creation';
  sortAsc   = false;

  // ── Réclamation en attente de suppression (depuis la liste, hors modal)
  toDelete: Reclamation | null = null;

  // ── Injection du service agent et du détecteur de changements
  constructor(private service: AgentService, private cdr: ChangeDetectorRef) {}

  // ── Initialisation : récupérer l'email stocké et charger l'historique
  ngOnInit(): void {
    const stored = localStorage.getItem('email');
    if (stored) {
      this.email = stored;
      this.loadReclamations();
    }
  }

  // ── Charger toutes les réclamations de l'agent (historique complet)
  loadReclamations(): void {
    this.service.getReclamations(this.email).subscribe({
      next: (data: Reclamation[]) => { this.reclamations = data; this.cdr.detectChanges(); },
      error: (err) => console.error('Erreur :', err),
    });
  }

  // ── Retourner les réclamations filtrées selon les cinq critères combinés
  get filtered(): Reclamation[] {
    const q = this.q.toLowerCase().trim();
    return this.reclamations.filter(r => {
      // Recherche textuelle sur référence, nom, prénom, catégorie et email
      const matchQ = !q ||
        r.reference.toLowerCase().includes(q) ||
        r.nom.toLowerCase().includes(q)       ||
        r.prenom.toLowerCase().includes(q)    ||
        r.categorie.toLowerCase().includes(q) ||
        r.email.toLowerCase().includes(q);

      const matchN = this.natureFilter   === 'TOUS' || r.nature    === this.natureFilter;
      const matchC = this.categoryFilter === 'TOUS' || r.categorie === this.categoryFilter;
      const matchP = this.priorityFilter === 'TOUS' || r.priorite  === this.priorityFilter;
      const matchS = this.statusFilter   === 'TOUS' || r.statut    === this.statusFilter;
      return matchQ && matchN && matchC && matchP && matchS;
    });
  }

  // ── Retourner les réclamations filtrées et triées selon la colonne active
  get sorted(): Reclamation[] {
    return [...this.filtered].sort((a, b) => {
      let va: any = a[this.sortField];
      let vb: any = b[this.sortField];

      // Traiter les valeurs nulles comme chaînes vides
      if (va == null) va = '';
      if (vb == null) vb = '';

      // Convertir en timestamp pour un tri chronologique correct
      if (this.sortField === 'date_creation') {
        va = new Date(va).getTime();
        vb = new Date(vb).getTime();
      }

      const cmp = va < vb ? -1 : va > vb ? 1 : 0;
      return this.sortAsc ? cmp : -cmp;
    });
  }

  // ── Appliquer un tri rapide par date via le sélecteur ASC/DESC
  setDateSort(order: 'ASC' | 'DESC'): void {
    this.dateSortOrder = order;
    this.sortField     = 'date_creation';
    this.sortAsc       = order === 'ASC';
    this.currentPage   = 1;
  }

  // ── Nombre total de pages selon la taille de page et les résultats filtrés
  get totalPages(): number {
    return Math.max(1, Math.ceil(this.filtered.length / this.pageSize));
  }

  // ── Retourner la tranche de réclamations affichée sur la page courante
  get paginated(): Reclamation[] {
    const start = (this.currentPage - 1) * this.pageSize;
    return this.sorted.slice(start, start + this.pageSize);
  }

  // ── Retourner le tableau des numéros de pages pour la navigation
  get pages(): number[] {
    return Array.from({ length: this.totalPages }, (_, i) => i + 1);
  }

  // ── Naviguer vers une page si elle est dans les bornes valides
  setPage(p: number): void {
    if (p >= 1 && p <= this.totalPages) this.currentPage = p;
  }

  // ── Changer la colonne de tri ou inverser la direction si déjà active
  setSort(field: keyof Reclamation): void {
    if (this.sortField === field) { this.sortAsc = !this.sortAsc; }
    else { this.sortField = field; this.sortAsc = true; }
    this.currentPage = 1;
  }

  // ── Retourner l'icône Bootstrap correspondant à l'état du tri sur une colonne
  sortIcon(field: keyof Reclamation): string {
    if (this.sortField !== field) return 'bi-arrow-down-up';
    return this.sortAsc ? 'bi-sort-up' : 'bi-sort-down';
  }

  // ── Réinitialiser tous les filtres et revenir à la première page
  resetFilters(): void {
    this.q              = '';
    this.natureFilter   = 'TOUS';
    this.categoryFilter = 'TOUS';
    this.priorityFilter = 'TOUS';
    this.statusFilter   = 'TOUS';
    this.currentPage    = 1;
  }

  // ── Compter le nombre de filtres actifs pour afficher un badge dans l'UI
  get activeFilterCount(): number {
    return [
      this.natureFilter   !== 'TOUS',
      this.categoryFilter !== 'TOUS',
      this.priorityFilter !== 'TOUS',
      this.statusFilter   !== 'TOUS',
      this.q.trim() !== '',
    ].filter(Boolean).length;
  }

  // ════════════════════════════════════════════════════════
  // MODAL DÉTAIL : ouverture et fermeture
  // ════════════════════════════════════════════════════════

  // ── Ouvrir le modal de détail pour une réclamation
  openDetails(r: Reclamation): void { this.selected = r; }

  // ── Fermer le modal de détail
  closeDetails(): void { this.selected = null; }

  // ════════════════════════════════════════════════════════
  // SUPPRESSION : confirmation SweetAlert2 puis retrait local
  // ════════════════════════════════════════════════════════

  // ── Supprimer une réclamation depuis la liste ou depuis le modal détails
  // toDelete est prioritaire sur selected (suppression hors modal)
  deleteReclamation(): void {
    const target = this.toDelete || this.selected;
    if (!target) return;

    Swal.fire({
      title: 'Êtes-vous sûr ?',
      text: `Supprimer la réclamation ${target.reference} ?`,
      icon: 'warning',
      showCancelButton: true,
      confirmButtonColor: '#7628a7',
      cancelButtonColor:  '#dc3545',
      confirmButtonText:  'Oui, supprimer !',
      cancelButtonText:   'Annuler'
    }).then((result) => {
      if (result.isConfirmed) {
        this.service.AgentDeleteReclamation(target.reference).subscribe({
          next: () => {
            // Retirer localement sans recharger toute la liste
            this.reclamations = this.reclamations.filter(
              item => item.reference !== target.reference
            );
            // Fermer le modal si la réclamation supprimée y était ouverte
            if (this.selected?.reference === target.reference) this.closeDetails();
            this.toDelete = null;
            this.cdr.detectChanges();
            Swal.fire('Supprimé !', 'La réclamation a été supprimée.', 'success');
          },
          error: () => Swal.fire('Erreur', 'Une erreur est survenue.', 'error')
        });
      } else {
        // Annulation : vider la cible de suppression
        this.toDelete = null;
      }
    });
  }

  // ════════════════════════════════════════════════════════
  // HELPERS CSS : classes et icônes pour le template
  // ════════════════════════════════════════════════════════

  // ── Retourner la classe CSS du badge selon le statut de la réclamation
  statusClass(st: Status): string {
    const m: Record<Status, string> = {
      ASSIGNE: 'badge badge-assigne', EN_COUR: 'badge badge-en-cours',
      RESOLUT: 'badge badge-resolue', CLOTURE: 'badge badge-cloture',
    };
    return m[st];
  }

  // ── Retourner la classe CSS du badge selon la priorité
  prioriteClass(p: Priorite): string {
    return p === 'HAUTE' ? 'badge badge-haute' : 'badge badge-normale';
  }

  // ── Retourner l'icône Bootstrap correspondant à la catégorie de réclamation
  categoryIcon(cat: string): string {
    const icons: Record<string, string> = {
      FACTURATION:           'bi-receipt',
      SOLDE:                 'bi-wallet2',
      DEBIT:                 'bi-credit-card',
      EQUIPEMENT:            'bi-tools',
      INSTALLATION:          'bi-wrench-adjustable',
      QUALITE_RESEAU_MOBILE: 'bi-reception-4',
      FORFAIT:               'bi-phone',
      COPURE_INTERNET:       'bi-wifi-off',
    };
    return icons[cat] || 'bi-tag';
  }

  // ── Nombre de réclamations résolues (statut RESOLUT)
  get countResolue(): number {
    return this.reclamations.filter(r => r.statut === 'RESOLUT').length;
  }

  // ── Nombre de réclamations clôturées (statut CLOTURE)
  get countCloture(): number {
    return this.reclamations.filter(r => r.statut === 'CLOTURE').length;
  }
}
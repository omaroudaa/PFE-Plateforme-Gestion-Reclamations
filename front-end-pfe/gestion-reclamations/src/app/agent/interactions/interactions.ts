import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { AgentService, InteractionResponse } from '../../services/agent-service';

// ── Types pour les filtres : type d'événement et rôle de l'auteur
type EventType  = 'TOUS' | 'ORIENTATION' | 'RETOUR_MANAGER';
type AutourType = 'TOUS' | 'MANAGER' | 'TECHNICIEN' | 'COMMERCIAL';

@Component({
  selector: 'app-interactions',
  standalone: true,
  imports: [CommonModule, FormsModule],
  templateUrl: './interactions.html',
  styleUrls: ['./interactions.css'],
})
export class InteractionsComponent implements OnInit {

  // ── Informations de l'agent connecté et son rôle
  email     = '';
  isManager = false;

  // ── Indicateur de chargement affiché pendant la requête
  loading = false;

  // ── Liste complète des interactions chargées depuis l'API
  interactions: InteractionResponse[] = [];

  // ════════════════════════════════════════════════════════
  // FILTRES : référence, type d'événement, auteur, plage de dates
  // ════════════════════════════════════════════════════════

  // ── Recherche par référence de réclamation
  searchRef = '';

  // ── Filtre par type d'événement (ORIENTATION, RETOUR_MANAGER...)
  filterEvent: EventType = 'TOUS';

  // ── Filtre par rôle de l'auteur (MANAGER, TECHNICIEN, COMMERCIAL)
  filterAuteur: AutourType = 'TOUS';

  // ── Plage de dates : date de début et date de fin inclusives
  filterDateDeb = '';
  filterDateFin = '';

  // ════════════════════════════════════════════════════════
  // PAGINATION
  // ════════════════════════════════════════════════════════

  // ── Page courante et nombre d'interactions par page
  page     = 1;
  pageSize = 10;

  // ── Injection du service agent et du détecteur de changements
  constructor(private service: AgentService, private cdr: ChangeDetectorRef) {}

  // ── Initialisation : récupérer l'email et le rôle puis charger les interactions
  ngOnInit(): void {
    const storedEmail = localStorage.getItem('email');
    const storedRole  = localStorage.getItem('agentType');
    if (storedEmail) {
      this.email     = storedEmail;
      this.isManager = storedRole === 'MANAGER';
      this.loadInteractions();
    }
  }

  // ── Charger toutes les interactions de l'agent et revenir à la page 1
  loadInteractions(): void {
    this.loading = true;
    this.service.getAllInteractions(this.email).subscribe({
      next: (data) => {
        this.interactions = data;
        this.loading      = false;
        this.page         = 1;
        this.cdr.detectChanges();
      },
      error: () => { this.loading = false; }
    });
  }

  // ── Retourner les interactions filtrées selon les quatre critères combinés
  get filtered(): InteractionResponse[] {
    return this.interactions.filter(i => {

      // Vérifier le type d'événement
      const matchEvent = this.filterEvent === 'TOUS' ||
        i.eventType === this.filterEvent;

      // Vérifier le rôle de l'auteur
      const matchAuteur = this.filterAuteur === 'TOUS' ||
        i.auteurType === this.filterAuteur;

      // Vérifier que la date est après ou égale à la date de début
      const matchDateDeb = !this.filterDateDeb ||
        new Date(i.date) >= new Date(this.filterDateDeb);

      // Vérifier que la date est avant ou égale à la fin de journée de la date de fin
      const matchDateFin = !this.filterDateFin ||
        new Date(i.date) <= new Date(this.filterDateFin + 'T23:59:59');

      return matchEvent && matchAuteur && matchDateDeb && matchDateFin;
    });
  }

  // ════════════════════════════════════════════════════════
  // PAGINATION : calcul des pages et navigation
  // ════════════════════════════════════════════════════════

  // ── Nombre total de pages (minimum 1 même si aucun résultat)
  get totalPages(): number {
    return Math.ceil(this.filtered.length / this.pageSize) || 1;
  }

  // ── Retourner la tranche d'interactions affichée sur la page courante
  get paginated(): InteractionResponse[] {
    const start = (this.page - 1) * this.pageSize;
    return this.filtered.slice(start, start + this.pageSize);
  }

  // ── Retourner le tableau des numéros de pages pour la navigation
  get pages(): number[] {
    return Array.from({ length: this.totalPages }, (_, i) => i + 1);
  }

  // ── Naviguer vers une page si elle est dans les bornes valides
  goToPage(p: number): void {
    if (p >= 1 && p <= this.totalPages) this.page = p;
  }

  // ── Réinitialiser tous les filtres et revenir à la première page
  resetFiltres(): void {
    this.searchRef     = '';
    this.filterEvent   = 'TOUS';
    this.filterAuteur  = 'TOUS';
    this.filterDateDeb = '';
    this.filterDateFin = '';
    this.page          = 1;
  }

  // ════════════════════════════════════════════════════════
  // HELPERS UI : libellés, classes CSS et icônes
  // ════════════════════════════════════════════════════════

  // ── Retourner le libellé affiché pour chaque type d'événement
  eventLabel(type: string): string {
    return { ORIENTATION: 'Orientation', RETOUR_MANAGER: 'Retour Manager', COMMENTAIRE: 'Commentaire' }[type] ?? type;
  }

  // ── Retourner la classe CSS du badge selon le type d'événement
  eventClass(type: string): string {
    return { ORIENTATION: 'badge-orient', RETOUR_MANAGER: 'badge-retour', COMMENTAIRE: 'badge-comment' }[type] ?? '';
  }

  // ── Retourner l'icône Bootstrap correspondant au type d'événement
  eventIcon(type: string): string {
    return { ORIENTATION: 'bi-send-fill', RETOUR_MANAGER: 'bi-arrow-return-left', COMMENTAIRE: 'bi-chat-left-text' }[type] ?? 'bi-dot';
  }

  // ── Retourner la classe CSS du rôle de l'auteur
  auteurClass(type: string): string {
    return { MANAGER: 'role-manager', TECHNICIEN: 'role-tech', COMMERCIAL: 'role-com' }[type] ?? '';
  }

  // ── Retourner le libellé affiché pour le rôle de l'auteur
  auteurLabel(type: string): string {
    return { MANAGER: 'Manager', TECHNICIEN: 'Technicien', COMMERCIAL: 'Commercial' }[type] ?? type;
  }

  // ════════════════════════════════════════════════════════
  // COMPTEURS : statistiques affichées en haut de la page
  // ════════════════════════════════════════════════════════

  // ── Nombre total d'orientations (sur toute la liste, sans filtre)
  get countOrientations(): number {
    return this.interactions.filter(i => i.eventType === 'ORIENTATION').length;
  }

  // ── Nombre total de retours au manager (sur toute la liste, sans filtre)
  get countRetours(): number {
    return this.interactions.filter(i => i.eventType === 'RETOUR_MANAGER').length;
  }

  // ── Nombre total d'interactions chargées (toutes catégories confondues)
  get countTotal(): number {
    return this.interactions.length;
  }
}
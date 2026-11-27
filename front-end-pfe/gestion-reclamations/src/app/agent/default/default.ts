import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink, RouterModule } from '@angular/router';
import { AgentService, InteractionResponse } from '../../services/agent-service';

// ── Types métier utilisés dans tout le composant
type Status        = 'ASSIGNE' | 'EN_COUR' | 'RESOLUT' | 'CLOTURE';
type Nature        = 'FIXE' | 'MOBILE';
type Priorite      = 'HAUTE' | 'NORMALE';
type AgentType     = 'COMMERCIAL' | 'TECHNICIEN';
type Disponibilite = 'LIBRE' | 'CHARGE' | 'SURCHARGE';
type EventType     = 'COMMENTAIRE' | 'ORIENTATION' | 'RETOUR_MANAGER';

// ── Structure complète d'une réclamation
export interface Reclamation {
  reference: string;
  num_concerne: number | null;
  nature: Nature;
  categorie: string;
  priorite: Priorite;
  statut: Status;
  date_creation: Date;
  description: string;
  num_mobile: number | null;
  nom: string;
  prenom: string;
  email: string;
  adresse: string;
  commentaire_ag: string;
}

// ── Structure d'un agent de l'équipe avec sa charge de travail
export interface AgentCharge {
  nom: string;
  email: string;
  agentType: AgentType;
  nombreReclamations: number;
  disponibilite: Disponibilite;
}

@Component({
  selector: 'app-default',
  standalone: true,
  imports: [CommonModule, FormsModule, RouterLink, RouterModule],
  templateUrl: './default.html',
  styleUrls: ['./default.css'],
})
export class DefaultAG implements OnInit {

  // ── Informations de l'agent connecté et son rôle
  email     = '';
  isManager = false;

  // ── Liste complète des réclamations assignées à l'agent
  reclamations: Reclamation[] = [];

  // ════════════════════════════════════════════════════════
  // MODAL 1 : Traitement / Consultation d'une réclamation
  // ════════════════════════════════════════════════════════

  // ── Réclamation actuellement ouverte dans le modal détails
  selected: Reclamation | null = null;

  // ── Timeline des interactions (commentaires, orientations, retours)
  interactions: InteractionResponse[] = [];
  interactionsLoading = false;

  // ── Formulaire de retour au manager (agents non-manager uniquement)
  showRetourForm = false;
  motifRetour    = '';

  // ════════════════════════════════════════════════════════
  // MODAL 2 : Orientation d'une réclamation (manager uniquement)
  // ════════════════════════════════════════════════════════

  // ── Contrôle la visibilité du modal d'orientation
  showOrientModal    = false;

  // ── Réclamation sélectionnée pour orientation
  orientSelected: Reclamation | null = null;

  // ── Liste des agents de l'équipe triés par charge
  teamAgents: AgentCharge[] = [];
  orientationLoading = false;
  orientationSuccess = false;

  // ── Motif obligatoire saisi par le manager avant d'assigner
  motifOrientation = '';

  // ════════════════════════════════════════════════════════
  // FILTRES : recherche textuelle, nature, catégorie, priorité
  // ════════════════════════════════════════════════════════

  q              = '';
  natureFilter:   'TOUS' | Nature   = 'TOUS';
  categoryFilter: string            = 'TOUS';
  priorityFilter: 'TOUS' | Priorite = 'TOUS';

  // ── Injection du service agent et du détecteur de changements
  constructor(private service: AgentService, private cdr: ChangeDetectorRef) {}

  // ── Initialisation : récupérer l'email et le rôle depuis le localStorage
  ngOnInit(): void {
    const storedEmail = localStorage.getItem('email');
    const storedRole  = localStorage.getItem('agentType');
    if (storedEmail) {
      this.email     = storedEmail;
      this.isManager = storedRole === 'MANAGER';
      this.loadReclamations();
    }
  }

  // ── Charger les réclamations assignées à l'agent connecté
  loadReclamations(): void {
    this.service.getReclamations(this.email).subscribe({
      next: (data) => { this.reclamations = data; this.cdr.detectChanges(); },
      error: (err)  => console.error('Erreur chargement :', err),
    });
  }

  // ════════════════════════════════════════════════════════
  // MODAL 1 — Traitement / Consultation
  // ════════════════════════════════════════════════════════

  // ── Ouvrir le modal détails et charger la timeline de la réclamation
  openDetails(r: Reclamation): void {
    this.selected       = { ...r };
    this.showRetourForm = false;
    this.motifRetour    = '';
    this.interactions   = [];
    this.loadInteractions(r.reference);
  }

  // ── Charger les interactions (commentaires, orientations, retours) d'une réclamation
  loadInteractions(reference: string): void {
    this.interactionsLoading = true;
    this.service.getInteractions(reference).subscribe({
      next: (data) => {
        this.interactions        = data;
        this.interactionsLoading = false;
        this.cdr.detectChanges();
      },
      error: () => { this.interactionsLoading = false; }
    });
  }

  // ── Fermer le modal détails et réinitialiser tous ses champs
  closeDetails(): void {
    this.selected       = null;
    this.interactions   = [];
    this.showRetourForm = false;
    this.motifRetour    = '';
  }

  // ── Sauvegarder les modifications de la réclamation et recharger la timeline
  saveSelected(): void {
    if (!this.selected) return;
    this.service.AgentUpdateReclamation(this.selected.reference, this.selected).subscribe({
      next: () => {
        // Mettre à jour localement sans recharger toute la liste
        this.reclamations = this.reclamations.map((r) =>
          r.reference === this.selected!.reference ? { ...this.selected! } : r
        );
        // Recharger la timeline car le statut peut avoir changé
        this.loadInteractions(this.selected!.reference);
        this.closeDetails();
        this.cdr.detectChanges();
        
      },
      error: () => alert('Erreur lors de la mise à jour.'),
    });
  }

  // ── Afficher le formulaire de retour au manager
  openRetourForm(): void { this.showRetourForm = true; }

  // ── Annuler le retour au manager et vider le motif
  cancelRetour(): void { this.showRetourForm = false; this.motifRetour = ''; }

  // ── Envoyer la réclamation au manager avec un motif et la retirer du dashboard agent
  retournerManager(): void {
    if (!this.selected || !this.motifRetour.trim()) {
      alert('Veuillez saisir un motif.');
      return;
    }
    this.service.retournerAuManager(this.selected.reference, this.motifRetour).subscribe({
      next: () => {
        // Retirer la réclamation du dashboard agent après retour
        this.reclamations = this.reclamations.filter(
          r => r.reference !== this.selected!.reference
        );
        this.closeDetails();
        this.cdr.detectChanges();
      },
      error: () => alert('Erreur lors du retour au manager.'),
    });
  }

  // ════════════════════════════════════════════════════════
  // MODAL 2 — Orientation (manager uniquement)
  // ════════════════════════════════════════════════════════

  // ── Ouvrir le modal d'orientation depuis la liste (stopPropagation évite d'ouvrir le modal détails)
  openOrientModal(r: Reclamation, event: Event): void {
    event.stopPropagation();
    this.orientSelected     = { ...r };
    this.orientationSuccess = false;
    this.motifOrientation   = '';
    this.teamAgents         = [];
    this.showOrientModal    = true;
    this.loadTeamAgents();
  }

  // ── Ouvrir le modal d'orientation depuis le footer du modal détails
  // Ferme d'abord le modal détails avant d'ouvrir le modal orientation
  openOrientFromDetails(event: Event): void {
    if (!this.selected) return;
    const reclamation = { ...this.selected };
    this.closeDetails();
    this.openOrientModal(reclamation, event);
  }

  // ── Fermer le modal d'orientation et réinitialiser tous ses champs
  closeOrientModal(): void {
    this.showOrientModal    = false;
    this.orientSelected     = null;
    this.teamAgents         = [];
    this.orientationSuccess = false;
    this.motifOrientation   = '';
  }

  // ── Charger les agents de l'équipe triés par charge croissante
  // Le premier de la liste est automatiquement l'agent suggéré
  loadTeamAgents(): void {
    this.orientationLoading = true;
    this.service.getAgentTeam(this.email).subscribe({
      next: (agents) => {
        this.teamAgents         = agents.sort((a, b) => a.nombreReclamations - b.nombreReclamations);
        this.orientationLoading = false;
        this.cdr.detectChanges();
      },
      error: () => { this.orientationLoading = false; },
    });
  }

  // ── Retourner l'email de l'agent le moins chargé (premier après le tri)
  get agentSuggere(): string {
    return this.teamAgents.length ? this.teamAgents[0].email : '';
  }

  // ── Orienter la réclamation vers un agent avec le motif saisi, puis la retirer du dashboard
  orienter(agentEmail: string): void {
    if (!this.orientSelected) return;

    // Motif obligatoire avant toute orientation
    if (!this.motifOrientation.trim()) {
      alert('Veuillez saisir un motif d\'orientation.');
      return;
    }

    this.service.orienterReclamation(
      this.orientSelected.reference,
      agentEmail,
      this.motifOrientation
    ).subscribe({
      next: () => {
        // Retirer la réclamation du dashboard manager après orientation
        this.reclamations = this.reclamations.filter(
          r => r.reference !== this.orientSelected!.reference
        );
        this.orientationSuccess = true;
        this.cdr.detectChanges();
        // Fermer automatiquement le modal après 1.8 secondes
        setTimeout(() => this.closeOrientModal(), 1800);
      },
      error: () => alert("Erreur lors de l'orientation."),
    });
  }

  // ════════════════════════════════════════════════════════
  // HELPERS UI : classes CSS, icônes et libellés
  // ════════════════════════════════════════════════════════

  // ── Retourner l'icône Bootstrap correspondant au type d'événement de la timeline
  eventIcon(type: EventType): string {
    return { COMMENTAIRE: 'bi-chat-left-text', ORIENTATION: 'bi-send', RETOUR_MANAGER: 'bi-arrow-return-left' }[type];
  }

  // ── Retourner le libellé affiché pour chaque type d'événement
  eventLabel(type: EventType): string {
    return { COMMENTAIRE: 'Commentaire', ORIENTATION: 'Orientation', RETOUR_MANAGER: 'Retour Manager' }[type];
  }

  // ── Retourner la classe CSS de la carte d'événement selon son type
  eventClass(type: EventType): string {
    return { COMMENTAIRE: 'event-commentaire', ORIENTATION: 'event-orientation', RETOUR_MANAGER: 'event-retour' }[type];
  }

  // ── Retourner la classe CSS de l'auteur selon son type (manager, technicien, commercial)
  auteurClass(type: string): string {
    return { MANAGER: 'auteur-manager', TECHNICIEN: 'auteur-tech', COMMERCIAL: 'auteur-com' }[type] ?? '';
  }

  // ── Retourner la classe CSS du badge selon le statut de la réclamation
  statusClass(st: Status): string {
    const map: Record<Status, string> = {
      ASSIGNE: 'badge badge-assigne', EN_COUR: 'badge badge-en-cours',
      RESOLUT: 'badge badge-resolue', CLOTURE: 'badge badge-cloture',
    };
    return map[st];
  }

  // ── Retourner la classe CSS du badge selon la priorité
  prioriteClass(p: Priorite): string {
    return p === 'HAUTE' ? 'badge badge-haute' : 'badge badge-normale';
  }

  // ── Retourner la classe CSS de disponibilité de l'agent
  dispoClass(d: Disponibilite): string {
    return { LIBRE: 'dispo-libre', CHARGE: 'dispo-charge', SURCHARGE: 'dispo-surcharge' }[d];
  }

  // ── Retourner le libellé de disponibilité de l'agent
  dispoLabel(d: Disponibilite): string {
    return { LIBRE: 'Libre', CHARGE: 'Chargé', SURCHARGE: 'Surchargé' }[d];
  }

  // ── Retourner l'icône Bootstrap selon le type d'agent
  agentIcon(t: AgentType): string {
    return t === 'TECHNICIEN' ? 'bi-tools' : 'bi-headset';
  }

  // ── Retourner le libellé descriptif du type d'agent
  agentLabel(t: AgentType): string {
    return t === 'TECHNICIEN' ? 'Technicien — Déplacement terrain' : 'Commercial — Résolution par appel';
  }

  // ── Retourner l'icône Bootstrap correspondant à la catégorie de réclamation
  categoryIcon(cat: string): string {
    const icons: Record<string, string> = {
      FACTURATION: 'bi-receipt', SOLDE: 'bi-wallet2', DEBIT: 'bi-credit-card',
      EQUIPEMENT: 'bi-tools', INSTALLATION: 'bi-wrench-adjustable',
      QUALITE_RESEAU_MOBILE: 'bi-reception-4', FORFAIT: 'bi-phone', COPURE_INTERNET: 'bi-wifi-off',
    };
    return icons[cat] || 'bi-tag';
  }

  // ── Retourner les réclamations filtrées (les CLOTURÉES sont toujours exclues)
  get filtered(): Reclamation[] {
    const q = this.q.toLowerCase().trim();
    return this.reclamations.filter((r) => {
      if (r.statut === 'CLOTURE') return false;
      const matchQ = !q || r.reference.toLowerCase().includes(q) ||
        r.nom.toLowerCase().includes(q) || r.prenom.toLowerCase().includes(q) ||
        r.categorie.toLowerCase().includes(q);
      return matchQ &&
        (this.natureFilter   === 'TOUS' || r.nature    === this.natureFilter) &&
        (this.categoryFilter === 'TOUS' || r.categorie === this.categoryFilter) &&
        (this.priorityFilter === 'TOUS' || r.priorite  === this.priorityFilter);
    });
  }

  // ── Nombre total de réclamations non clôturées (affiché dans le header)
  get totalCount(): number { return this.reclamations.filter(r => r.statut !== 'CLOTURE').length; }

  // ── Nombre de réclamations haute priorité non clôturées
  get hauteCount(): number { return this.reclamations.filter(r => r.priorite === 'HAUTE' && r.statut !== 'CLOTURE').length; }
}
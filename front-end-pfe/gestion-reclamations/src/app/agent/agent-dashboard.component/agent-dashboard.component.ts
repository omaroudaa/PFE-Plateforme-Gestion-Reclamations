import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { RouterLink, RouterLinkActive, RouterModule, RouterOutlet } from '@angular/router';
import { Router } from '@angular/router';
import Swal from 'sweetalert2';
import { AgentService } from '../../services/agent-service';

@Component({
  selector: 'app-agent-dashboard',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive, RouterModule, RouterOutlet],
  templateUrl: './agent-dashboard.component.html',
  styleUrls: ['./agent-dashboard.component.css'],
})
export class AgentDashboardComponent implements OnInit {

  // ── Informations de l'agent connecté
  email!: string;
  year = new Date().getFullYear();
  statut = 'En service';
  fullName: string = '';
  AgentEmail: String = '';

  // ── Contrôle l'affichage de la sidebar
  sidebarOpen = true;

  // ── Compteurs de réclamations par statut pour le tableau de bord
  status = {
    total: 0,
    assigne: 0,
    enCour: 0,
    resolut: 0
  };

  // ── Injection du routeur, du service agent et du détecteur de changements
  constructor(private router: Router, private service: AgentService, private cdr: ChangeDetectorRef) {}

  // ── Initialisation : récupérer l'email stocké puis charger les données
  ngOnInit(): void {
    const storedEmail = localStorage.getItem("email");
    if (storedEmail) {
      this.email = storedEmail;
      this.loadStatus();
    }
    this.getAgent();
  }

  // ── Charger le profil de l'agent connecté (nom, prénom, email)
  getAgent() {
    this.service.getProfile(this.email).subscribe({
      next: (res: any) => {
        this.fullName = res.nom + ' ' + res.prenom;
        this.AgentEmail = res.email;
        this.cdr.detectChanges();
      },
      error: (err) => console.error("Erreur API:", err)
    });
  }

  // ── Éléments de navigation de la sidebar
  // Les entrées avec action:'logout' déclenchent la déconnexion au lieu de naviguer
  nav = [
    { label: 'Dashboard',    icon: 'bi-grid',             route: '/agent-home' },
    { label: 'Mon profil',   icon: 'bi bi-person-circle', route: '/agent-home/profil' },
    { label: 'Historique',   icon: 'bi-inboxes',          route: '/agent-home/history' },
    { label: 'Interactions', icon: 'bi-chat-dots',        route: '/agent-home/interactions' },
    { label: 'Statistiques', icon: 'bi-bar-chart',        route: '/agent-home/stats' },
    { label: 'Déconnexion',  icon: 'bi-box-arrow-right',  action: 'logout' as const },
  ];

  // ── Charger et compter les réclamations de l'agent par statut
  loadStatus() {
    // Réinitialiser les compteurs avant chaque chargement
    this.status = { total: 0, assigne: 0, enCour: 0, resolut: 0 };

    this.service.getStatus(this.email).subscribe({
      next: (data: string[]) => {
        if (!data || data.length === 0) return;

        this.status.total = data.length;

        // Incrémenter chaque compteur selon le statut reçu
        data.forEach(s => {
          if      (s === "ASSIGNE") this.status.assigne++;
          else if (s === "EN_COUR") this.status.enCour++;
          else if (s === "RESOLUT") this.status.resolut++;
        });

        this.cdr.detectChanges();
      },
      error: (err) => console.error("Erreur lors du comptage des statuts", err)
    });
  }

  // ── Ouvrir ou fermer la sidebar
  toggleSidebar(): void {
    this.sidebarOpen = !this.sidebarOpen;
  }

  // ── Gérer le clic sur un élément de navigation
  // Si l'élément a une action (ex: logout), l'exécuter au lieu de naviguer
  onNavClick(item: any): void {
    if (item.action === 'logout') this.logout();
  }

  // ── Afficher une confirmation SweetAlert2 avant de déconnecter l'agent
  logout(): void {
    const swal = Swal.mixin({ buttonsStyling: true });

    swal.fire({
      title: 'Êtes-vous sûr ?',
      text: 'Vous allez être déconnecté de votre session.',
      icon: 'warning',
      showCancelButton: true,
      confirmButtonText: 'Oui, me déconnecter',
      cancelButtonText: 'Annuler',
      confirmButtonColor: '#7628a7',
      cancelButtonColor: '#dc3545',
      reverseButtons: true,
    }).then(result => {
      // Supprimer le token et l'email puis rediriger vers la page d'accueil
      if (result.isConfirmed) {
        localStorage.removeItem('token');
        localStorage.removeItem('email');
        this.router.navigateByUrl('/home');
      }
    });
  }
}
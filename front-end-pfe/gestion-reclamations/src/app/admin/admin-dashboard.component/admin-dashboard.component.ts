import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import Swal from 'sweetalert2';
import { AdminService } from '../../services/admin-service';
import { AuthService } from '../../services/auth-service';


@Component({
  selector: 'app-admin-dashboard',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './admin-dashboard.component.html',
  styleUrls: ['./admin-dashboard.component.css'],
})
export class AdminDashboardComponent implements OnInit {

  // ── Injection des dépendances : routeur, service admin, détection de changements, auth
  constructor(
    private router: Router,
    private service: AdminService,
    private cdr: ChangeDetectorRef,
    public authService: AuthService
  ) {}

  // ── Variables d'état du composant
  year = new Date().getFullYear();
  sidebarOpen = true;

  // ── Statistiques affichées sur le dashboard
  clients = 0;
  agents = 0;
  reclamations = 0;
  notCloturedReclamations = 0;

  // ── Informations du profil admin connecté
  fullName: string = '';
  AdminEmail: String = '';
  email!: string;


  // ── Initialisation : récupérer l'email stocké puis charger les données
  ngOnInit(): void {
    const storedEmail = localStorage.getItem("email");
    if (storedEmail) {
      this.email = storedEmail;
      this.loadStats();
    }
    this.loadAdmin();
  }

  // ── Charger le profil de l'admin connecté (nom, prénom, email)
  loadAdmin() {
    this.service.getProfile(this.email).subscribe({
      next: (res: any) => {
        this.fullName = res.nom + ' ' + res.prenom;
        this.AdminEmail = res.email;
        this.cdr.detectChanges();
      }
    });
  }

  // ── Charger les statistiques globales (clients, agents, réclamations)
  loadStats() {
    this.service.Getstats().subscribe({
      next: (res: any) => {
        this.clients = res.clients;
        this.agents = res.agents;
        this.reclamations = res.reclamations;
        this.notCloturedReclamations = res.notClotured;
        this.cdr.detectChanges();
      },
      error: (err) => console.error(err)
    });
  }

  // ── Éléments de navigation de la sidebar
  // superAdminOnly : true = visible uniquement pour les super-admins
  nav = [
    { label: 'Dashboard',               icon: 'bi-grid',             route: '/admin-home',                superAdminOnly: false },
    { label: 'Mon profil',              icon: 'bi bi-person-circle', route: '/admin-home/profil',          superAdminOnly: false },
    { label: 'Comptes clients',         icon: 'bi-people',           route: '/admin-home/gestion-client', superAdminOnly: false },
    { label: 'Comptes agents',          icon: 'bi-headset',          route: '/admin-home/gestion-agent',  superAdminOnly: false },
    { label: 'Comptes Administrateurs', icon: 'bi-shield-lock',      route: '/admin-home/gestion-admins', superAdminOnly: true  },
    { label: 'Journal d\'activité',     icon: 'bi-journal-text',     route: '/admin-home/audit-logs',     superAdminOnly: true  },
    { label: 'Statistiques',            icon: 'bi-bar-chart',        route: '/admin-home/stats',          superAdminOnly: false },
    { label: 'Déconnexion',             icon: 'bi-box-arrow-right',  route: null,                         superAdminOnly: false },
  ];


  // ── Ouvrir ou fermer la sidebar
  toggleSidebar(): void { this.sidebarOpen = !this.sidebarOpen; }

  // ── Gérer le clic sur un élément de navigation
  // Si route est null (Déconnexion), déclencher la confirmation de logout
  onNavClick(item: any): void {
    if (!item.route) { this.logoutConfirm(); return; }
    this.router.navigate([item.route]);
  }

  // ── Afficher une confirmation SweetAlert2 avant de déconnecter l'admin
  async logoutConfirm(): Promise<void> {
    const res = await Swal.fire({
      title: 'Déconnexion',
      text: 'Confirmez-vous la déconnexion de votre espace admin ?',
      icon: 'question',
      showCancelButton:  true,
      confirmButtonText: 'Oui, se déconnecter',
      cancelButtonText:  'Annuler',
      reverseButtons:    true,
    });
    // Supprimer le token et rediriger vers la page d'accueil
    if (res.isConfirmed) {
      localStorage.removeItem('token');
      this.router.navigateByUrl('/home');
    }
  }
}
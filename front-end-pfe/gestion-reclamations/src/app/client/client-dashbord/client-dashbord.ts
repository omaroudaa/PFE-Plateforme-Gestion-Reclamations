import { ChangeDetectorRef, Component } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterLink, RouterLinkActive, RouterOutlet } from '@angular/router';
import Swal from 'sweetalert2';
import { ClientService } from '../../services/client-service';
import { Chatbot } from '../chatbot/chatbot';

type NavItem = {
  label: string;
  icon: string;      
  route?: string;  
  action?: 'logout' | 'chat';
};

@Component({
  selector: 'app-client-dashbord',
  standalone: true,
  imports: [CommonModule, RouterLink, RouterLinkActive, RouterOutlet ,Chatbot],
  templateUrl: './client-dashbord.html',
  styleUrls: ['./client-dashbord.css'],
})
export class ClientDashbord {

  chatOpen = false;

  // Ouvrir le chatbot
  openChat() {
    this.chatOpen = true;
  }

  constructor(
    private router: Router,
    private service: ClientService ,
    private cdr : ChangeDetectorRef
  ) {}

  fullName : string = '';
  numero!: number;

  // Initialisation des données du client
  ngOnInit() {
    const storedNumero = localStorage.getItem("numero");

    if (storedNumero) {
      this.numero = Number(storedNumero);
    }

    this.getClient();
  }

  // Récupération du profil client
  getClient(){

    this.service.getProfile(this.numero).subscribe({

      next: (res: any) => {
        this.fullName = res.nom + ' ' + res.prenom;
        this.cdr.detectChanges();
      },

      error: (err) => {
        console.error("Erreur API:", err);
      }

    });
  }

  year = new Date().getFullYear();

  sidebarOpen = true;

  // Liste des éléments de navigation
  nav: NavItem[] = [
    { label: 'Accueil', icon: 'bi bi-grid', route: '/client-home' },
    { label: 'Mon profil', icon: 'bi bi-person-circle', route: '/client-home/profil' },
    { label: 'Déposer une réclamation', icon: 'bi bi-pencil-square', route: '/client-home/reclamations/new' },
    { label: 'Suivre une réclamation', icon: 'bi bi-search', route: '/client-home/getReclamation' },
    { label: 'Historique', icon: 'bi bi-clock-history', route: '/client-home/history' },
    { label: 'TT Assistant', icon: 'bi bi-robot', action: 'chat' },
    { label: 'Déconnexion', icon: 'bi bi-box-arrow-right', action: 'logout' },
  ];

  // Ouvrir/Fermer la sidebar
  toggleSidebar() {
    this.sidebarOpen = !this.sidebarOpen;
  }

  // Gestion des actions du menu
  onNavClick(item: NavItem) {

    if (item.action === 'logout') {
      this.logout();
    }

    else if (item.action == 'chat') {
      this.openChat();  
    }
  }

  // Déconnexion du client
  logout() {

   const swalWithBootstrapButtons = Swal.mixin({

       customClass: {
         confirmButton: "btn btn-success ms-2",
         cancelButton: "btn btn-danger"
       },

       buttonsStyling: false
     });
   
     swalWithBootstrapButtons.fire({

       title: "Êtes-vous sûr ?",
       text: "Vous allez être déconnecté de votre session.",
       icon: "warning",
       showCancelButton: true,
       confirmButtonText: "Oui, me déconnecter",
       cancelButtonText: "Annuler",
       reverseButtons: true

     }).then((result) => {
   
       if (result.isConfirmed) {

         localStorage.removeItem('token');
         localStorage.removeItem('numero');

         this.router.navigateByUrl('/home');
       }
     });
  }

  // Liste des actions rapides
  quickActions = [
    {
      title: 'Déposer une réclamation',
      desc: 'Signaler un incident ou un souci de service.',
      icon: 'bi bi-pencil-square',
      route: '/client-home/reclamations/new',
    },
    {
      title: 'Suivre une réclamation',
      desc: 'Vérifier l’état avec numéro / référence.',
      icon: 'bi bi-search',
      route: '/client-home/getReclamation',
    },
    {
      title: 'Historique',
      desc: 'Consulter toutes vos réclamations passées.',
      icon: 'bi bi-clock-history',
      route: '/client-home/history',
    },
    {
      title: 'TT Assistant',
      desc: 'Obtenir une aide rapide 24/7.',
      icon: 'bi bi-robot',
      action: 'chat'
    },
  ];

  // Gestion des actions rapides
  handleAction(q: any) {

    if (q.action === 'chat') {

      this.openChat();

    } else if (q.route) {

      this.router.navigate([q.route]);
    }
  }
}
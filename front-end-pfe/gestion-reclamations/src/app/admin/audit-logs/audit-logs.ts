import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { AdminService } from '../../services/admin-service';

@Component({
  selector: 'app-audit-logs',
  standalone: true,
  imports: [CommonModule],
  templateUrl: './audit-logs.html',
  styleUrls: ['./audit-logs.css']
})
export class AuditLogsComponent implements OnInit {

  // ── Liste des entrées du journal d'activité chargées depuis l'API
  logs: any[] = [];

  // ── Indicateur de chargement affiché pendant la requête
  loading = true;

  // ── Injection du service admin et du détecteur de changements
  constructor(private service: AdminService, private cdr: ChangeDetectorRef) {}

  // ── Initialisation : charger les logs au démarrage du composant
  ngOnInit(): void {
    this.service.getLogs().subscribe({
      next: (res) => {
        this.logs = res;
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (err) => {
        console.error(err);
        this.loading = false;
      }
    });
  }

  // ── Retourner la classe CSS du badge selon le type d'action effectuée
  // Vert = connexion | Bleu = création | Orange = modification | Rouge = suppression
  getBadgeClass(action: string): string {
    switch (action) {
      case 'CONNEXION':               return 'badge-green';
      case 'CREATION_AGENT':
      case 'CREATION_CLIENT':
      case 'DEPOT_RECLAMATION':       return 'badge-blue';
      case 'MODIFICATION_AGENT':
      case 'MODIFICATION_CLIENT':
      case 'MODIFICATION_RECLAMATION':
      case 'TRAITEMENT_RECLAMATION':  return 'badge-orange';
      case 'SUPPRESSION_AGENT':
      case 'SUPPRESSION_CLIENT':
      case 'SUPPRESSION_RECLAMATION': return 'badge-red';
      default:                        return 'badge-gray';
    }
  }
}
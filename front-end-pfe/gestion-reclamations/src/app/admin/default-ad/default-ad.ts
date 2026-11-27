import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { Router, RouterModule } from '@angular/router';
import { AdminService } from '../../services/admin-service';


@Component({
  selector: 'app-default-ad',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './default-ad.html',
  styleUrl: './default-ad.css',
})
export class DefaultAd implements OnInit {

  // ── Compteurs de comptes clients (actifs / suspendus)
  ActifAcounts = 0;
  SuspendedAcounts = 0;

  // ── Tableau formaté pour l'affichage des stats comptes (label, count, percent)
  accountsStats: any[] = [];

  // ── Tableau formaté pour l'affichage des agents par service
  agentsByServiceStats: any[] = [];
  totalAgents = 0;

  // ── Injection du routeur, du service admin et du détecteur de changements
  constructor(private router: Router, private service: AdminService, private cdr: ChangeDetectorRef) {}

  // ── Initialisation : charger les statistiques des comptes et des agents
  ngOnInit(): void {
    this.loadAcountsStats();
    this.loadAgentsStats();
  }

  // ── Charger la répartition des comptes clients (actifs / suspendus) avec pourcentages
  loadAcountsStats() {
    this.service.GetAcountStats().subscribe({
      next: (res: any) => {
        this.ActifAcounts = res.ACTIF || 0;
        this.SuspendedAcounts = res.SUSPENDUE || 0;
        const total = this.ActifAcounts + this.SuspendedAcounts;

        // Construire le tableau avec le pourcentage de chaque statut sur le total
        this.accountsStats = [
          {
            label: 'Actifs',
            key: 'ACTIF',
            count: this.ActifAcounts,
            percent: total ? (this.ActifAcounts / total) * 100 : 0
          },
          {
            label: 'Suspendus',
            key: 'SUSPENDU',
            count: this.SuspendedAcounts,
            percent: total ? (this.SuspendedAcounts / total) * 100 : 0
          }
        ];
        this.cdr.detectChanges();
      },
      error: (err) => console.error(err)
    });
  }

  // ── Charger la répartition des agents par service avec pourcentages
  loadAgentsStats() {
    this.service.GetAgentsStats().subscribe({
      next: (res: any) => {
        // Convertir l'objet clé/valeur reçu en tableau exploitable
        const entries = Object.entries(res);

        // Calculer le total pour dériver les pourcentages
        this.totalAgents = entries.reduce((sum, [, value]) => sum + Number(value), 0);

        // Transformer chaque entrée en objet { label, count, percent } pour le template
        this.agentsByServiceStats = entries.map(([key, value]) => ({
          label: key,
          count: value,
          percent: this.totalAgents ? (Number(value) / this.totalAgents) * 100 : 0
        }));
        this.cdr.detectChanges();
      },
      error: (err) => console.error(err)
    });
  }
}
import { CommonModule } from '@angular/common';
import { ChangeDetectorRef, Component, OnInit, ViewChild } from '@angular/core';
import { BaseChartDirective } from 'ng2-charts';
import { ChartData, ChartOptions, Chart, registerables } from 'chart.js';
import { AdminService } from '../../services/admin-service';
import { FormsModule } from '@angular/forms';

// Enregistrer tous les composants Chart.js nécessaires (barres, lignes, pie, etc.)
Chart.register(...registerables);

@Component({
  selector: 'app-admin-stats',
  standalone: true,
  imports: [CommonModule, FormsModule, BaseChartDirective],
  templateUrl: './admin-stats.html',
  styleUrl: './admin-stats.css',
})
export class AdminStats implements OnInit {

  // ── Références directes aux instances ng2-charts pour forcer la mise à jour
  @ViewChild('barChart') barChart?: BaseChartDirective;
  @ViewChild('lineChart') lineChart?: BaseChartDirective;

  // ── Compteurs de comptes clients (actifs / suspendus)
  ActifAcounts = 0;
  SuspendedAcounts = 0;
  accountsStats: any[] = [];

  // ── Statistiques des agents regroupés par service
  agentsByServiceStats: any[] = [];
  totalAgents = 0;

  // ── Instances Chart.js gérées manuellement (pie et donut)
  addressChart: any;
  pieChartInstance: any;

  // ── Plage de dates sélectionnée pour le graphique linéaire
  startDate: string = '';
  endDate: string = '';

  // ── Correspondance entre les clés API et les libellés affichés
  labelMap: Record<string, string> = {
    'FACTURATION':           'Facturation',
    'SOLDE':                 'Solde',
    'DEBIT':                 'Débit',
    'EQUIPEMENT':            'Équipement',
    'INSTALLATION':          'Installation',
    'QUALITE_RESEAU_MOBILE': 'Qualité réseau',
    'FORFAIT':               'Forfait',
    'COPURE_INTERNET':       'Coupure internet'
  };

  // ── Liste des catégories de réclamations (clés du labelMap)
  categories = Object.keys(this.labelMap);

  // ── Configuration du graphique en barres (réclamations par catégorie)
  barChartOptions: ChartOptions<'bar'> = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      title: { display: true, text: 'Réclamations par catégorie', font: { size: 15, weight: 'bold' } },
      legend: { display: false }
    },
    scales: {
      y: { beginAtZero: true, ticks: { stepSize: 1, font: { size: 12 } }, grid: { color: 'rgba(0,0,0,0.05)' } },
      x: { ticks: { font: { size: 11 }, maxRotation: 45, minRotation: 45 }, grid: { display: false } }
    }
  };

  // ── Configuration du graphique linéaire (évolution dans le temps)
  lineChartOptions: ChartOptions<'line'> = {
    responsive: true,
    maintainAspectRatio: false,
    plugins: {
      title: { display: true, text: 'Évolution des réclamations (7 derniers jours)', font: { size: 15, weight: 'bold' } },
      legend: { display: false }
    },
    scales: {
      y: { beginAtZero: true, ticks: { stepSize: 1, font: { size: 12 } }, grid: { color: 'rgba(0,0,0,0.05)' } },
      x: { ticks: { font: { size: 11 }, maxRotation: 45, minRotation: 45, maxTicksLimit: 8 }, grid: { display: false } }
    }
  };

  // ── Données initiales du graphique en barres (labels et valeurs vides au départ)
  barChartData: ChartData<'bar'> = {
    labels: [],
    datasets: [{
      data: [],
      label: 'Réclamations par catégorie',
      backgroundColor: ['#42A5F5','#66BB6A','#FFA726','#AB47BC','#FF7043','#26C6DA','#D4E157','#8D6E63'],
      borderRadius: 8
    }]
  };

  // ── Données initiales du graphique linéaire (labels et valeurs vides au départ)
  lineChartData: ChartData<'line'> = {
    labels: [],
    datasets: [{
      data: [],
      label: 'Réclamations par jour',
      borderColor: '#42A5F5',
      backgroundColor: 'rgba(66,165,245,0.2)',
      fill: true, tension: 0.3, pointRadius: 5, pointHoverRadius: 7, borderWidth: 2
    }]
  };

  // ── Injection du service admin et du détecteur de changements
  constructor(private service: AdminService, private cdr: ChangeDetectorRef) {}

  // ── Initialisation : charger tous les graphiques et statistiques
  ngOnInit(): void {
    this.loadBarStats();

    // Calculer la plage par défaut : les 7 derniers jours
    const end = new Date();
    const start = new Date();
    start.setDate(end.getDate() - 7);
    this.startDate = this.formatDate(start);
    this.endDate = this.formatDate(end);
    this.loadLineStats(this.startDate, this.endDate);

    this.loadAcountsStats();
    this.loadAgentsStats();
    this.loadPieChart();
    this.loadAddressDonut();
  }

  // ── Réagir au changement manuel des dates (inputs startDate / endDate)
  onPeriodChange(): void {
    if (this.startDate && this.endDate && this.startDate <= this.endDate) {
      this.updateLineChartTitle();
      this.loadLineStats(this.startDate, this.endDate);
    }
  }

  // ── Réagir à la sélection rapide d'une période prédéfinie (7j, 30j, etc.)
  onQuickSelect(event: Event): void {
    const days = parseInt((event.target as HTMLSelectElement).value);
    if (!days) return;
    const end = new Date();
    const start = new Date();
    start.setDate(end.getDate() - days);
    this.startDate = this.formatDate(start);
    this.endDate = this.formatDate(end);
    this.updateLineChartTitle();
    this.loadLineStats(this.startDate, this.endDate);
  }

  // ── Mettre à jour le titre du graphique linéaire selon la plage sélectionnée
  updateLineChartTitle(): void {
    this.lineChartOptions = {
      ...this.lineChartOptions,
      plugins: {
        ...this.lineChartOptions.plugins,
        title: {
          display: true,
          text: `Évolution du ${this.formatLabel(this.startDate)} au ${this.formatLabel(this.endDate)}`,
          font: { size: 15, weight: 'bold' }
        }
      }
    };
  }

  // ── Charger les statistiques par catégorie et alimenter le graphique en barres
  loadBarStats(): void {
    this.service.GetGlobalBarStats().subscribe({
      next: (data: any[]) => {
        // Aligner les données reçues sur l'ordre fixe des catégories (0 si absente)
        const stats = this.categories.map(cat => {
          const found = data.find(d => d[0] === cat);
          return { categorie: cat, nombre: found ? found[1] : 0 };
        });
        this.barChartData = {
          labels: stats.map(s => this.labelMap[s.categorie] ?? s.categorie),
          datasets: [{ ...this.barChartData.datasets[0], data: stats.map(s => s.nombre) }]
        };
        this.cdr.detectChanges();
        this.barChart?.update();
      },
      error: err => console.error('BAR ERROR:', err)
    });
  }

  // ── Charger l'évolution des réclamations sur la plage de dates donnée
  loadLineStats(startDate: string, endDate: string): void {
    this.service.getGlobalLineStats(startDate, endDate).subscribe({
      next: (data: any[]) => {
        this.lineChartData = {
          labels: data.map(d => this.formatLabel(d[0])),
          datasets: [{ ...this.lineChartData.datasets[0], data: data.map(d => d[1]) }]
        };
        this.cdr.detectChanges();
        this.lineChart?.update();
      },
      error: err => console.error('LINE ERROR:', err)
    });
  }

  // ── Charger les statistiques des comptes clients (actifs / suspendus) avec pourcentages
  loadAcountsStats(): void {
    this.service.GetAcountStats().subscribe({
      next: (res: any) => {
        this.ActifAcounts = res.ACTIF || 0;
        this.SuspendedAcounts = res.SUSPENDUE || 0;
        const total = this.ActifAcounts + this.SuspendedAcounts;
        this.accountsStats = [
          { label: 'Actifs',    key: 'ACTIF',    count: this.ActifAcounts,     percent: total ? (this.ActifAcounts / total) * 100 : 0 },
          { label: 'Suspendus', key: 'SUSPENDU',  count: this.SuspendedAcounts, percent: total ? (this.SuspendedAcounts / total) * 100 : 0 }
        ];
        this.cdr.detectChanges();
      },
      error: err => console.error(err)
    });
  }

  // ── Charger la répartition des agents par service avec pourcentages
  loadAgentsStats(): void {
    this.service.GetAgentsStats().subscribe({
      next: (res: any) => {
        const entries = Object.entries(res);
        this.totalAgents = entries.reduce((sum, [, value]) => sum + Number(value), 0);
        this.agentsByServiceStats = entries.map(([key, value]) => ({
          label: key, count: value,
          percent: this.totalAgents ? (Number(value) / this.totalAgents) * 100 : 0
        }));
        this.cdr.detectChanges();
      },
      error: err => console.error(err)
    });
  }

  // ── Construire le graphique pie (répartition des réclamations par type de ligne)
  loadPieChart(): void {
    this.service.getDonutStats().subscribe(res => {
      // Détruire l'instance précédente pour éviter les doublons Canvas
      if (this.pieChartInstance) this.pieChartInstance.destroy();

      this.pieChartInstance = new Chart('pieChart', {
        type: 'pie',
        data: {
          labels: ['Fixe', 'Mobile', 'Autre'],
          datasets: [{
            data: [res.fixe || 0, res.mobile || 0, res.autre || 0],
            backgroundColor: ['#6f42c1', '#0d6efd', '#ffc107']
          }]
        },
        options: {
          responsive: true,
          maintainAspectRatio: false,
          plugins: { legend: { position: 'bottom' } }
        }
      });
      this.cdr.detectChanges();
    });
  }

  // ── Construire le graphique donut (répartition des clients par adresse / gouvernorat)
  loadAddressDonut(): void {
    this.service.getClientAdressesStats().subscribe({
      next: (res: any) => {
        // Détruire l'instance précédente pour éviter les doublons Canvas
        if (this.addressChart) this.addressChart.destroy();

        // Extraire dynamiquement les labels et valeurs depuis la réponse API
        const entries = Object.entries(res);
        const labels = entries.map(([key]) => key);
        const data   = entries.map(([, value]) => Number(value));

        this.addressChart = new Chart('addressDonut', {
          type: 'doughnut',
          data: {
            labels: labels,
            datasets: [{
              data: data,
              backgroundColor: ['#6f42c1','#0d6efd','#20c997','#ffc107','#dc3545']
            }]
          },
          options: {
            responsive: true,
            maintainAspectRatio: false,
            cutout: '65%',
            plugins: {
              legend: {
                display: true,
                position: 'bottom',
                labels: { boxWidth: 10, padding: 10, usePointStyle: true, font: { size: 9.5 } }
              }
            }
          }
        });
        this.cdr.detectChanges();
      },
      error: err => console.error('DONUT ADDRESS ERROR:', err)
    });
  }

  // ── Convertir un objet Date en chaîne format YYYY-MM-DD (pour les requêtes API)
  formatDate(date: Date): string {
    return date.toISOString().split('T')[0];
  }

  // ── Convertir une chaîne YYYY-MM-DD en date lisible en français (pour les labels)
  formatLabel(dateStr: string): string {
    return new Date(dateStr).toLocaleDateString('fr-FR');
  }
}
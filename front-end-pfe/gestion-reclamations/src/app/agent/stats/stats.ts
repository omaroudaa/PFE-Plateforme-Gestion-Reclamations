import { ChangeDetectorRef, Component, OnInit, ViewChild } from '@angular/core';
import { BaseChartDirective } from 'ng2-charts';       
import { ChartData, ChartOptions, Chart, registerables } from 'chart.js';  
import { FormsModule } from '@angular/forms';           
import { AgentService } from '../../services/agent-service';

// Active tous les types de graphiques Chart.js (bar, line, pie, etc.)
Chart.register(...registerables);

@Component({
  selector: 'app-stats',     
  standalone: true,   
  imports: [BaseChartDirective, FormsModule],
  templateUrl: './stats.html',
  styleUrls: ['./stats.css'],
})
export class Stats implements OnInit {
  // RÉFÉRENCES AUX GRAPHIQUES

  @ViewChild('barChart') barChart?: BaseChartDirective;
  @ViewChild('lineChart') lineChart?: BaseChartDirective;

  // VARIABLES DE LA PÉRIODE
  startDate: string = ''; 
  endDate: string = '';  
  agentId: string = ''; 

  // TRADUCTION DES CATÉGORIES
  // Tableau de correspondance : clé API → label lisible en français
  labelMap: Record<string, string> = {
    'FACTURATION': 'Facturation',
    'SOLDE': 'Solde',
    'DEBIT': 'Débit',
    'EQUIPEMENT': 'Équipement',
    'INSTALLATION': 'Installation',
    'QUALITE_RESEAU_MOBILE': 'Qualité réseau',
    'FORFAIT': 'Forfait',
    'COPURE_INTERNET': 'Coupure internet'
  };

  // On extrait automatiquement les clés du labelMap pour avoir la liste des catégories
  // Résultat : ['FACTURATION', 'SOLDE', 'DEBIT', ...]
  categories = Object.keys(this.labelMap);

  // Configuration visuelle du graphique en barres
  barChartOptions: ChartOptions<'bar'> = {
    responsive: true, 
    plugins: {
      title: {
        display: true,
        text: 'Réclamations par catégorie', 
        font: { size: 16 }
      },
      legend: { display: true, position: 'top' } 
    },
    scales: {
      y: {
        beginAtZero: true,        
        ticks: { stepSize: 1 }  
      },
      x: {
        ticks: {
          font: { size: 13 },     
          maxRotation: 30,     
          minRotation: 30        
        }
      }
    }
  };

  barChartType: 'bar' = 'bar';  

  // Données initiales du bar chart (vides au départ, remplies par loadStats)
  barChartData: ChartData<'bar'> = {
    labels: [],  
    datasets: [{
      data: [],   
      label: 'Réclamations par catégorie',
      backgroundColor: [ 
        '#42A5F5', '#66BB6A', '#FFA726', '#AB47BC',
        '#FF7043', '#26C6DA', '#D4E157', '#8D6E63'
      ],
      borderRadius: 8 
    }]
  };

  // Configuration visuelle du graphique en courbe
  lineChartOptions: ChartOptions<'line'> = {
    responsive: true,
    plugins: {
      title: {
        display: true,
        text: 'Évolution des réclamations (7 derniers jours)', 
        font: { size: 16 }
      },
      legend: { display: true, position: 'top' }
    },
    scales: {
      y: {
        beginAtZero: true,
        ticks: { stepSize: 1 }
      },
      x: {
        ticks: {
          font: { size: 13 },
          maxRotation: 30,
          minRotation: 30
        }
      }
    }
  };

  lineChartType: 'line' = 'line';  

  // Données initiales du line chart (vides au départ, remplies par loadLineStats)
  lineChartData: ChartData<'line'> = {
    labels: [],  
    datasets: [{
      data: [],   
      label: 'Réclamations par jour',
      borderColor: '#42A5F5',              
      backgroundColor: 'rgba(66,165,245,0.2)',
      fill: true,          
      tension: 0.3,   
      pointRadius: 5,        
      pointHoverRadius: 7,  
      borderWidth: 2         
    }]
  };

  constructor(private service: AgentService, private cdr: ChangeDetectorRef) {}

  ngOnInit(): void {
    const mail = localStorage.getItem('email');  
    if (mail) {
      this.service.getProfile(mail).subscribe({
        next: (res: any) => {
          this.agentId = res.id;  
          this.loadStats(res.id); 

          // Calcul de la période par défaut : aujourd'hui - 7 jours
          const end = new Date();
          const start = new Date();
          start.setDate(end.getDate() - 7);

          // Conversion en format texte YYYY-MM-DD pour les champs date du HTML
          this.startDate = this.formatDate(start);
          this.endDate = this.formatDate(end);

          this.loadLineStats(this.agentId, this.startDate, this.endDate);
        }
      });
    }
  }

  onPeriodChange(): void {
    // On vérifie que les deux dates sont remplies ET que la date début est avant la date fin
    if (this.startDate && this.endDate && this.startDate <= this.endDate) {
      this.updateLineChartTitle();                              // Met à jour le titre
      this.loadLineStats(this.agentId, this.startDate, this.endDate);
    }
  }

  onQuickSelect(event: Event): void {
    // On récupère la valeur choisie dans le select (ex: "7", "14", "30", "90")
    const days = parseInt((event.target as HTMLSelectElement).value);
    if (!days) return;

    const end = new Date();
    const start = new Date();
    start.setDate(end.getDate() - days);  // ex: aujourd'hui - 30 jours

    // On met à jour startDate et endDate → les champs date dans le HTML se mettent à jour aussi
    this.startDate = this.formatDate(start);
    this.endDate = this.formatDate(end);

    this.updateLineChartTitle();
    this.loadLineStats(this.agentId, this.startDate, this.endDate);
  }

  // =======================
  // MISE À JOUR DU TITRE DU GRAPHIQUE
  // =======================
  // Met à jour le titre pour afficher la période actuellement visualisée
  updateLineChartTitle(): void {
    // On recopie toutes les options existantes avec "..." (spread operator)
    // et on remplace uniquement le titre
    this.lineChartOptions = {
      ...this.lineChartOptions,       // Copie tout ce qui existait avant
      plugins: {
        ...this.lineChartOptions.plugins,  // Copie les autres plugins (légende, etc.)
        title: {
          display: true,
          // Exemple de résultat : "Évolution des réclamations du 01/04/2026 au 11/04/2026"
          text: `Évolution des réclamations du ${this.formatLabel(this.startDate)} au ${this.formatLabel(this.endDate)}`,
          font: { size: 16 }
        }
      }
    };
  }

  // =======================
  // CHARGEMENT DES DONNÉES DU BAR CHART
  // =======================
  loadStats(id: string) {
    // Appel API pour récupérer les réclamations par catégorie de cet agent
    this.service.AgentGetStas(id).subscribe({
      next: (data: any[]) => {

        // Pour chaque catégorie connue, on cherche si l'API a retourné une valeur
        // Si non trouvée, on met 0 par défaut
        const stats = this.categories.map(cat => {
          const found = data.find(d => d[0] === cat);  // d[0] = nom catégorie, d[1] = nombre
          return { categorie: cat, nombre: found ? found[1] : 0 };
        });

        // On remplace les données du graphique
        this.barChartData = {
          labels: stats.map(s => this.labelMap[s.categorie] ?? s.categorie),  // Labels en français
          datasets: [{
            ...this.barChartData.datasets[0],  // On garde les couleurs et styles existants
            data: stats.map(s => s.nombre)     // On met les nouvelles valeurs
          }]
        };

        this.cdr.detectChanges();  // Force Angular à détecter le changement de données
        this.barChart?.update();   // Force Chart.js à redessiner le graphique
      },
      error: err => console.error('BAR ERROR:', err)  // Affiche l'erreur dans la console
    });
  }

  // =======================
  // CHARGEMENT DES DONNÉES DU LINE CHART
  // =======================
  // Appelée au démarrage ET à chaque changement de période
  loadLineStats(id: string, startDate: string, endDate: string) {
    // Appel API avec l'ID de l'agent et la période choisie
    this.service.getLineStats(id, startDate, endDate).subscribe({
      next: (data: any[]) => {
        // data est un tableau de paires [date, nombre]
        // Exemple : [["2026-04-04", 1], ["2026-04-05", 0], ["2026-04-06", 2]]

        this.lineChartData = {
          labels: data.map(d => this.formatLabel(d[0])),  // Dates formatées en français
          datasets: [{
            ...this.lineChartData.datasets[0],  // On garde les couleurs et styles
            data: data.map(d => d[1])           // On met les nouvelles valeurs
          }]
        };

        this.cdr.detectChanges();
        this.lineChart?.update();
      },
      error: err => console.error('LINE ERROR:', err)
    });
  }

  // =======================
  // FORMATAGE DE DATE POUR L'API
  // =======================
  // Convertit un objet Date en texte "YYYY-MM-DD" (format attendu par l'API)
  // Exemple : new Date() → "2026-04-11"
  formatDate(date: Date): string {
    return date.toISOString().split('T')[0];
    // toISOString() donne "2026-04-11T00:00:00.000Z"
    // split('T')[0] garde uniquement la partie "2026-04-11"
  }

  // =======================
  // FORMATAGE DE DATE POUR L'AFFICHAGE
  // =======================
  // Convertit une date texte "YYYY-MM-DD" en format lisible français "DD/MM/YYYY"
  // Exemple : "2026-04-11" → "11/04/2026"
  formatLabel(dateStr: string): string {
    const date = new Date(dateStr);
    return date.toLocaleDateString('fr-FR');  // 'fr-FR' = format français
  }
}
import { Component, AfterViewInit, Inject, PLATFORM_ID, OnInit } from '@angular/core';
import { CommonModule, isPlatformBrowser } from '@angular/common';
import { RouterModule } from '@angular/router';

@Component({
  selector: 'app-home-page',
  standalone: true,
  imports: [CommonModule, RouterModule],
  templateUrl: './home-page.html',
  styleUrl: './home-page.css',
})

export class HomePage implements AfterViewInit, OnInit {

  menuOpen = false;

  authMenuOpen = false;

  adminMenuOpen = false;

  constructor(
    @Inject(PLATFORM_ID) private platformId: Object
  ) {}

  // Initialisation des événements du navigateur
  ngOnInit() {

    if (isPlatformBrowser(this.platformId)) {

      window.addEventListener('click', () => {

        this.authMenuOpen = false;
        this.adminMenuOpen = false;

      });
    }
  }

  // Ouvrir/Fermer le menu principal
  toggleMenu() {
    this.menuOpen = !this.menuOpen;
  }

  // Gestion du menu authentification
  toggleAuthMenu() {

    this.authMenuOpen = !this.authMenuOpen;

    this.adminMenuOpen = false;
  }

  // Fermeture du menu authentification
  closeAuthMenu() {
    this.authMenuOpen = false;
  }

  // Gestion du menu admin
  toggleAdminMenu(event: Event) {

    event.stopPropagation();

    this.adminMenuOpen = !this.adminMenuOpen;

    this.authMenuOpen = false;
  }

  // Fermeture du menu admin
  closeAdminMenu() {
    this.adminMenuOpen = false;
  }

  // Gestion des animations après chargement de la vue
  ngAfterViewInit(): void {

    if (!isPlatformBrowser(this.platformId)) return;

    const els = Array.from(
      document.querySelectorAll<HTMLElement>('.animate.onscroll')
    );

    if (!('IntersectionObserver' in window)) {

      els.forEach(el => el.classList.add('in'));

      return;
    }

    const obs = new IntersectionObserver(

      (entries) => {

        entries.forEach((e) => {

          if (e.isIntersecting) {
            (e.target as HTMLElement).classList.add('in');
          }

        });
      },

      { threshold: 0.12 }
    );

    els.forEach((el) => obs.observe(el));
  }
}
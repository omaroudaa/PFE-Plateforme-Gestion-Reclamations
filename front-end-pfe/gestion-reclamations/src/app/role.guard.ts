import { Injectable } from '@angular/core';
import { CanActivate, ActivatedRouteSnapshot, Router } from '@angular/router';
import { AuthService } from './services/auth-service';

@Injectable({ providedIn: 'root' })

export class RoleGuard implements CanActivate {

  constructor(
    private auth: AuthService,
    private router: Router
  ) {}

  // Vérification des accès selon le rôle utilisateur
  canActivate(route: ActivatedRouteSnapshot): boolean {

    // Vérification si l'utilisateur est connecté
    if (!this.auth.isLoggedIn()) {

      this.router.navigateByUrl('/login');

      return false;
    }

    const role = this.auth.getRole();

    const allowedRoles = route.data['roles'] as string[];

    // Vérification des rôles autorisés
    if (role && allowedRoles.includes(role)) {

      return true;
    }

    // Redirection si accès refusé
    this.router.navigateByUrl('/forbidden');

    return false;
  }
}
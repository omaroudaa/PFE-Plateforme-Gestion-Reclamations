import { HttpInterceptorFn } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError } from 'rxjs/operators';
import { throwError } from 'rxjs';
import Swal from 'sweetalert2';

// Intercepteur HTTP pour gérer le token JWT
export const authInterceptor: HttpInterceptorFn = (req, next) => {

  const router = inject(Router);

  const token = localStorage.getItem('token');

  // Ignorer les routes d'authentification
  if (req.url.includes('/authenticate') || req.url.includes('/auth')) {
    return next(req);
  }

  // Ajouter le token JWT aux requêtes
  let authReq = req;

  if (token) {

    authReq = req.clone({
      setHeaders: {
        Authorization: `Bearer ${token}`
      }
    });
  }

  return next(authReq).pipe(

    // Gestion des erreurs HTTP
    catchError((error) => {

      // Gestion session expirée ou token invalide
      if (error.status === 500) {

        localStorage.removeItem('token');

        Swal.fire({
          icon: 'warning',
          title: 'Session expirée',
          text: 'Veuillez vous reconnecter'
        });

        router.navigateByUrl('/home');
      }

      return throwError(() => error);
    })
  );
};
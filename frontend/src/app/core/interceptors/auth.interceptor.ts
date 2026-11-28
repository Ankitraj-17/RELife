import { HttpInterceptorFn, HttpErrorResponse } from '@angular/common/http';
import { inject } from '@angular/core';
import { Router } from '@angular/router';
import { catchError, throwError } from 'rxjs';

export const authInterceptor: HttpInterceptorFn = (req, next) => {
  const router = inject(Router);
  const token = localStorage.getItem('relife_token');

  let authReq = req;
  if (token && !req.url.includes('/api/auth/')) {
    authReq = req.clone({
      setHeaders: {
        Authorization: `Bearer ${token}`
      }
    });
  }

  return next(authReq).pipe(
    catchError((error: HttpErrorResponse) => {
      if ((error.status === 401 || error.status === 403) && !req.url.includes('/api/auth/')) {
        localStorage.removeItem('relife_token');
        localStorage.removeItem('relife_user');
        router.navigate(['/login']);
      }
      return throwError(() => error);
    })
  );
};

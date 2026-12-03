import { inject, Injectable } from '@angular/core';
import { CanActivate, Router } from '@angular/router';
import { AlertService } from '../util-services/alert.service';
import { AuthStore } from '../stores/auth.store';

@Injectable({
    providedIn: 'root',
})
export class AuthGuard implements CanActivate {
    authStore = inject(AuthStore);
    alertSrevice = inject(AlertService);
    router = inject(Router);

    canActivate(): boolean {
        if (this.authStore.currUser()) {
            return true;
        } else {
            this.router.navigateByUrl('/users/login');
            this.alertSrevice.showAlert({
                alert: 'Insurficient credetials for this resource. Please login!',
                type: 'warning',
            });
            return false;
        }
    }
}

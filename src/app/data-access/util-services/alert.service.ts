import { computed, Injectable, signal } from '@angular/core';

type AlertType = 'danger' | 'warning' | 'info' | 'success';
interface IAlert {
    alert: string;
    type: AlertType;
}

@Injectable({
    providedIn: 'root',
})
export class AlertService {
    private _alert = signal<IAlert | null>(null);
    alert = computed(() => this._alert());

    showAlert(alertItem: IAlert) {
        this.clearAlerts();
        this._alert.set(alertItem);

        switch (alertItem.type) {
            case 'success':
                setTimeout(() => this.clearAlerts(), 4000);
                break;
            case 'info':
            case 'warning':
                setTimeout(() => this.clearAlerts(), 5000);
                break;
            case 'danger':
                setTimeout(() => this.clearAlerts(), 6000);
                break;
        }
    }

    clearAlerts() {
        this._alert.set(null);
    }
}

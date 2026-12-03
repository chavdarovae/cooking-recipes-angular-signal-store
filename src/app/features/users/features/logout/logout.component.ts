import {
    Component,
    inject,
    OnInit,
    ChangeDetectionStrategy,
} from '@angular/core';
import { Router } from '@angular/router';
import { AuthStore } from '@app/data-access/stores/auth.store';

@Component({
    selector: 'rcp-logout',
    imports: [],
    changeDetection: ChangeDetectionStrategy.OnPush,
    template: '',
})
export class LogoutComponent implements OnInit {
    authStore = inject(AuthStore);
    router = inject(Router);

    ngOnInit(): void {
        this.authStore.logout();
    }
}

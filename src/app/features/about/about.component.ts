import { AuthStore } from '@app/data-access/stores/auth.store';
import {
    ChangeDetectionStrategy,
    Component,
    inject,
    OnInit,
} from '@angular/core';
import { RouterModule } from '@angular/router';

@Component({
    selector: 'rcp-about',
    imports: [RouterModule],
    templateUrl: './about.component.html',
    styleUrl: './about.component.scss',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AboutComponent implements OnInit {
    protected authStore = inject(AuthStore);

    ngOnInit(): void {
        setTimeout(() => {
            if (!this.authStore.isBackendResponsive()) {
                this.authStore.getOwnAccount();
            }
        }, 60000);
    }
}

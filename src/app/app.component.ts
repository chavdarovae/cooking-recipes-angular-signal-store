import {
    Component,
    inject,
    OnInit,
    ChangeDetectionStrategy,
} from '@angular/core';
import { RouterOutlet } from '@angular/router';
import {
    AlertComponent,
    FooterComponent,
    HeaderComponent,
} from './data-access';
import { AuthStore } from './data-access/stores/auth.store';

@Component({
    selector: 'app-root',
    templateUrl: './app.component.html',
    styleUrl: './app.component.scss',
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [RouterOutlet, HeaderComponent, FooterComponent, AlertComponent],
})
export class AppComponent implements OnInit {
    // services
    protected authStore = inject(AuthStore);

    ngOnInit(): void {
        this.authStore.getOwnAccount();
    }
}

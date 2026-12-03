import {
    Component,
    inject,
    OnInit,
    ChangeDetectionStrategy,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { AuthStore } from '@app/data-access/stores/auth.store';
import { InputFieldComponent } from '@app/ui';

@Component({
    selector: 'rcp-login',
    imports: [FormsModule, RouterModule, InputFieldComponent],
    templateUrl: './login.component.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    styleUrl: './login.component.scss',
})
export class LoginComponent implements OnInit {
    router = inject(Router);
    protected authStore = inject(AuthStore);

    model: any = {
        email: '',
        password: '',
    };

    ngOnInit(): void {
        if (this.authStore.currUser()) {
            this.router.navigateByUrl('/');
        }
    }

    onSubmit() {
        if (!this.model.email || !this.model.password) {
            return;
        }
        this.authStore.login(this.model);
    }
}

import { Component, inject, ChangeDetectionStrategy } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { AuthStore } from '@app/data-access/stores/auth.store';
import { InputFieldComponent } from '@app/ui';

@Component({
    selector: 'rcp-register',
    imports: [FormsModule, RouterModule, InputFieldComponent],
    templateUrl: './register.component.html',
    changeDetection: ChangeDetectionStrategy.OnPush,
    styleUrl: './register.component.scss',
})
export class RegisterComponent {
    private authStore = inject(AuthStore);

    model: any = {
        username: '',
        email: '',
        password: '',
    };
    submitted = false;

    onSubmit() {
        this.submitted = true;
        // if (!this.model.email || !this.model.password|| !this.model.username) {
        // 	return;
        // }
        this.authStore.register(this.model);
    }
}

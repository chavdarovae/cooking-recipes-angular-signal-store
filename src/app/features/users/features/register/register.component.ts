import { Component, inject, ChangeDetectionStrategy } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterModule } from '@angular/router';
import { AuthService } from 'src/app/data-access';
import { InputFieldComponent } from 'src/app/ui';

@Component({
    selector: 'rcp-register',
    imports: [FormsModule, RouterModule, InputFieldComponent],
    templateUrl: './register.component.html',
    changeDetection: ChangeDetectionStrategy.Eager,
    styleUrl: './register.component.scss',
})
export class RegisterComponent {
    authService = inject(AuthService);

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
        this.authService.register(this.model).subscribe();
    }
}

import { Component, input, ChangeDetectionStrategy } from '@angular/core';
import { NgForm } from '@angular/forms';
import { RouterLink } from '@angular/router';
import { IAccountRes } from '@app/utils';

@Component({
    selector: 'rcp-user-card',
    templateUrl: './user-card.component.html',
    styleUrl: './user-card.component.scss',
    imports: [RouterLink],
    changeDetection: ChangeDetectionStrategy.OnPush,
    providers: [NgForm],
})
export class UserCradComponent {
    account = input.required<IAccountRes>();
}

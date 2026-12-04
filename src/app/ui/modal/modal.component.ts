import {
    ChangeDetectionStrategy,
    Component,
    input,
    model,
    output,
} from '@angular/core';
import { RouterModule } from '@angular/router';

@Component({
    selector: 'rcp-modal',
    templateUrl: './modal.component.html',
    styleUrl: './modal.component.scss',
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [RouterModule],
})
export class ModalComponent {
    // inputs
    readonly entity = input.required<string>();
    readonly show = model<boolean>(false);

    // output
    readonly close = output<boolean>();

    protected closeModal(confirmation?: boolean) {
        this.close.emit(!!confirmation);
        this.show.set(false);
    }
}

import { TitleCasePipe } from '@angular/common';
import {
    ChangeDetectionStrategy,
    Component,
    EventEmitter,
    input,
    Input,
    output,
    Output,
} from '@angular/core';
import { ControlContainer, FormsModule, NgForm } from '@angular/forms';
import { EnumToListPipe } from '@app/utils';

@Component({
    selector: 'rcp-input-select',
    imports: [FormsModule, TitleCasePipe, EnumToListPipe],
    viewProviders: [
        {
            provide: ControlContainer,
            useExisting: NgForm,
        },
    ],
    templateUrl: './input-select.component.html',
    styleUrl: './input-select.component.scss',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class InputSelectComponent<T> {
    readonly inpValue = input.required<undefined | T>();
    readonly modelName = input.required<string>();
    readonly isDisabled = input<boolean>(false);
    readonly isRequired = input<boolean>(false);
    readonly selectList = input<T[]>();
    readonly selectListEnum = input<Record<string, T>>();
    readonly selectEcceptions = input<string[]>([]);
    readonly label = input<string>();
    readonly placeholder = input<string>('');

    readonly onSelectChanged = output<undefined | T>();
    readonly onSelectFocusedOut = output<undefined | T>();
    readonly onSelectFocusedIn = output<undefined | T>();
}

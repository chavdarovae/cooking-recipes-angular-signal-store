import { TitleCasePipe } from '@angular/common';
import {
    AfterViewInit,
    ChangeDetectionStrategy,
    Component,
    ElementRef,
    input,
    output,
    ViewChild,
} from '@angular/core';
import { ControlContainer, FormsModule, NgForm } from '@angular/forms';
import {
    debounceTime,
    distinctUntilChanged,
    fromEvent,
    map,
    Observable,
    tap,
} from 'rxjs';

@Component({
    selector: 'rcp-input-field',
    imports: [FormsModule, TitleCasePipe],
    viewProviders: [
        {
            provide: ControlContainer,
            useExisting: NgForm,
        },
    ],
    templateUrl: './input-field.component.html',
    styleUrl: './input-field.component.scss',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class InputFieldComponent implements AfterViewInit {
    // input
    readonly inpValue = input.required<string | null | undefined>();
    readonly modelName = input.required<string>();
    readonly inpType = input<'email' | 'number' | 'text' | 'password'>('text');
    readonly isTypeAhead = input<boolean>(false);
    readonly isDisabled = input<boolean>(false);
    readonly isRequired = input<boolean>(false);
    readonly placeholder = input<string>('');
    readonly label = input<string>();
    readonly pattern = input<string | RegExp>('');
    readonly minLength = input<number | null>(null);
    readonly maxLength = input<number | null>(null);

    // output
    readonly onInpChanged = output<string>();
    readonly onInpFocusedOut = output<string>();
    readonly onInpFocusedIn = output<string>();

    @ViewChild('inpFieldRef') inpFieldRef!: ElementRef;

    protected inputStream$!: Observable<string>;

    ngAfterViewInit(): void {
        if (this.inpFieldRef?.nativeElement) {
            this.inputStream$ = fromEvent<any>(
                this.inpFieldRef?.nativeElement,
                'keyup',
            ).pipe(
                map((event: Event) => (event.target as HTMLInputElement).value),
                debounceTime(this.isTypeAhead() ? 300 : 0),
                distinctUntilChanged(),
                tap((value) => this.onInpChanged.emit(value)),
            );

            this.inputStream$.subscribe();
        }
    }
}

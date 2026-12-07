import { TitleCasePipe } from '@angular/common';
import {
    AfterViewInit,
    ChangeDetectionStrategy,
    Component,
    DestroyRef,
    ElementRef,
    inject,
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
    // services
    private readonly destroyRef = inject(DestroyRef);

    // inputs
    readonly inpValue = input.required<string | undefined>();
    readonly modelName = input.required<string>();
    readonly inpType = input<'email' | 'number' | 'text' | 'password'>('text');
    readonly placeholder = input<string>('');
    readonly isTypeAhead = input<boolean>(false);
    readonly isDisabled = input<boolean>(false);
    readonly isRequired = input<boolean>(false);
    readonly label = input<string>();
    readonly pattern = input<string | RegExp>('');
    readonly minLength = input<number | null>(null);
    readonly maxLength = input<number | null>(null);

    // outputs
    readonly onInpChanged = output<string>();
    readonly onInpFocusedOut = output<string>();
    readonly onInpFocusedIn = output<string>();

    @ViewChild('inpFieldRef') inpFieldRef!: ElementRef;

    ngAfterViewInit(): void {
        const el = this.inpFieldRef?.nativeElement;
        if (!el) {
            return;
        }
        fromEvent<any>(this.inpFieldRef?.nativeElement, 'keyup')
            .pipe(
                map((event: Event) => (event.target as HTMLInputElement).value),
                debounceTime(this.isTypeAhead() ? 300 : 0),
                distinctUntilChanged(),
                tap((value) => this.onInpChanged.emit(value)),
                takeUntilDestroyed(this.destroyRef),
            )
            .subscribe();
    }
}

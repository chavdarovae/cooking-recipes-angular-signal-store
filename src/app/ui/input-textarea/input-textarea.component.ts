import { TitleCasePipe } from '@angular/common';
import {
    AfterViewInit,
    ChangeDetectionStrategy,
    Component,
    ElementRef,
    input,
    model,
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
    selector: 'rcp-input-textarea',
    imports: [FormsModule, TitleCasePipe],
    viewProviders: [
        {
            provide: ControlContainer,
            useExisting: NgForm,
        },
    ],
    templateUrl: './input-textarea.component.html',
    styleUrl: './input-textarea.component.scss',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class InputTextareaComponent implements AfterViewInit {
    readonly inpValue = model.required<string | null | undefined>();
    readonly modelName = input.required<string>();
    readonly isTypeAhead = input<boolean>(false);
    readonly isDisabled = input<boolean>(false);
    readonly isRequired = input<boolean>(false);
    readonly placeholder = input<string>('');
    readonly label = input<string>();
    readonly pattern = input<string | RegExp>('');
    readonly minLength = input<number | null>(null);
    readonly maxLength = input<number | null>(null);

    readonly onInpChanged = output<string>();
    readonly onInpFocusedOut = output<string>();
    readonly onInpFocusedIn = output<string>();

    @ViewChild('inpTextareaRef') inpTextareaRef!: ElementRef;

    protected inputStream$!: Observable<string>;

    ngAfterViewInit(): void {
        if (this.inpTextareaRef?.nativeElement) {
            this.inputStream$ = fromEvent<any>(
                this.inpTextareaRef?.nativeElement,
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

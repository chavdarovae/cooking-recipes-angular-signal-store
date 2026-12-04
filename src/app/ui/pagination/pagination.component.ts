import { NgClass } from '@angular/common';
import {
    Component,
    input,
    ChangeDetectionStrategy,
    output,
    computed,
} from '@angular/core';
import { InputSelectComponent } from '../input-select/input-select.component';
import { IMetaDataListRes, PAGINATION } from '@app/utils';

@Component({
    selector: 'rcp-pagination',
    templateUrl: './pagination.component.html',
    styleUrl: './pagination.component.scss',
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [NgClass, InputSelectComponent],
})
export class PaginationComponent {
    // inputs
    readonly paging = input.required<IMetaDataListRes>();

    // outputs
    readonly onPagingChange = output<{ page: number; pageSize: number }>();

    // computed
    protected readonly maxCount = computed<number>(() => {
        return Math.min(
            this.paging().page * this.paging().pageSize,
            this.paging().total,
        );
    });
    protected readonly minCount = computed<number>(() => {
        return Math.max((this.paging().page - 1) * this.paging().pageSize, 1);
    });

    // auxiliary constants
    protected readonly pagingSizeOptions = PAGINATION.pageSizeOptions;
}

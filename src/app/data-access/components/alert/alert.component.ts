import { ChangeDetectionStrategy, Component, inject } from '@angular/core';
import { AlertService } from '../../util-services/alert.service';

@Component({
    selector: 'rcp-alert',
    imports: [],
    templateUrl: './alert.component.html',
    styleUrl: './alert.component.scss',
    changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AlertComponent {
    protected alertService = inject(AlertService);
}

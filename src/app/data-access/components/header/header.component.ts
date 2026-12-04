import { CommonModule, JsonPipe, UpperCasePipe } from '@angular/common';
import { Component, inject, ChangeDetectionStrategy } from '@angular/core';
import { RouterModule } from '@angular/router';
import { IsAuthorisedDirective } from '../../directives/auth.directive';
import { IAppMenuItem, ListFilterPipe, MENU_ITEMS } from '@app/utils';
import { AuthStore } from '@app/data-access/stores/auth.store';

@Component({
    selector: 'rcp-header',
    templateUrl: './header.component.html',
    styleUrls: ['./header.component.scss'],
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [
        CommonModule,
        RouterModule,
        IsAuthorisedDirective,
        UpperCasePipe,
        ListFilterPipe,
    ],
})
export class HeaderComponent {
    // services
    protected authStore = inject(AuthStore);

    // auxiliary constats
    protected readonly menuItems: IAppMenuItem[] = Object.entries(
        MENU_ITEMS,
    ).map(([key, value]) => ({ title: key, ...value }));

    protected filterMenuMainMenu(
        mainMenuName: string,
        equals: boolean,
    ): (item: IAppMenuItem) => boolean {
        return (item: IAppMenuItem) =>
            equals
                ? item.underMainMenu === mainMenuName
                : item.underMainMenu !== mainMenuName;
    }
}

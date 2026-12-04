import {
    Component,
    inject,
    ChangeDetectionStrategy,
    signal,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { IAccountRes, IGenericListRes, UserRolesEnum } from '@app/utils';
import { RecipeService } from '../../data-access/recipe.service';
import { IRecipeRes } from '../../utils/recipe.interface';
import { RecipeQuery } from '../../utils/recipe.models';
import { FormsModule } from '@angular/forms';
import { InputFieldComponent, InputSelectComponent } from '@app/ui';
import { UserCreateEditModel } from '@app/features/users/utils/user.models';
import { AuthStore } from '@app/data-access/stores/auth.store';
import { toObservable } from '@angular/core/rxjs-interop';
import { switchMap, Observable, of, map, catchError } from 'rxjs';
import { AsyncPipe } from '@angular/common';
import { HttpErrorResponse } from '@angular/common/http';
import { AlertService } from '@app/data-access';

@Component({
    selector: 'rcp-recipes-account',
    templateUrl: './recipes-account.component.html',
    styleUrl: './recipes-account.component.scss',
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [
        RouterLink,
        FormsModule,
        InputFieldComponent,
        InputSelectComponent,
        AsyncPipe,
    ],
})
export class RecipesAccountComponent {
    // services
    private recipeService = inject(RecipeService);
    protected authStore = inject(AuthStore);
    protected alertService = inject(AlertService);

    // main entities
    protected user: UserCreateEditModel = UserCreateEditModel.fromAccountDTO(
        this.authStore.currUser()!,
    );

    protected ownRecipeList$: Observable<IRecipeRes[]> = toObservable(
        this.authStore.currUser,
    ).pipe(
        switchMap((ownAccount: IAccountRes | null | undefined) => {
            if (!ownAccount) {
                return of([] as IRecipeRes[]);
            }
            const query: RecipeQuery = new RecipeQuery(
                undefined,
                undefined,
                undefined,
                undefined,
                ownAccount?.id,
            );
            return this.recipeService.getAll(query).pipe(
                map((res: IGenericListRes<IRecipeRes>) => res.data),
                catchError((err: HttpErrorResponse) => {
                    this.alertService.showAlert({
                        alert: 'Somethning went wrong with loading your recipe list!',
                        type: 'danger',
                    });
                    return of([] as IRecipeRes[]);
                }),
            );
        }),
    );

    // auxiliary variables
    protected isEditMode = signal<boolean>(false);

    // auxiliary constants
    protected readonly userRolesEnum = UserRolesEnum;

    constructor() {}

    protected updateOwnAccount() {
        this.authStore.updateOwnAccount(this.user);
        // .pipe(tap(() => (this.isEditMode = false)));
    }
}

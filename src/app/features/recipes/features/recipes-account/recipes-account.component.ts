import {
    Component,
    inject,
    OnInit,
    Signal,
    ChangeDetectionStrategy,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { IGenericListRes, UserRolesEnum } from '@app/utils';
import { RecipeService } from '../../data-access/recipe.service';
import { IRecipeRes } from '../../utils/recipe.interface';
import { RecipeQuery } from '../../utils/recipe.models';
import { FormsModule } from '@angular/forms';
import { InputFieldComponent, InputSelectComponent } from '@app/ui';
import { UserCreateEditModel } from '@app/features/users/utils/user.models';
import { AuthStore } from '@app/data-access/store/auth.store';

@Component({
    selector: 'rcp-recipes-account',
    templateUrl: './recipes-account.component.html',
    styleUrl: './recipes-account.component.scss',
    changeDetection: ChangeDetectionStrategy.Eager,
    imports: [
        RouterLink,
        FormsModule,
        InputFieldComponent,
        InputSelectComponent,
    ],
})
export class RecipesAccountComponent implements OnInit {
    // services
    private recipeService = inject(RecipeService);
    authStore = inject(AuthStore);

    // main entities
    user = UserCreateEditModel.fromAccountDTO(this.authStore.currUser()!);
    ownRecipesResSig: Signal<IGenericListRes<IRecipeRes>> =
        this.recipeService.recipesSig;

    // auxiliary
    isEditMode = false;
    userRolesEnum = UserRolesEnum;

    constructor() {}

    ngOnInit(): void {
        this.recipeService.reloadRecipes(
            new RecipeQuery(undefined, this.authStore.currUser()?.id),
        );
    }

    updateOwnAccount() {
        this.authStore.updateOwnAccount(this.user);
        // .pipe(tap(() => (this.isEditMode = false)));
    }
}

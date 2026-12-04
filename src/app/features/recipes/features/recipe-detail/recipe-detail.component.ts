import {
    Component,
    inject,
    Input,
    OnInit,
    ChangeDetectionStrategy,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { ModalComponent } from '@app/ui';
import { RecipeQuery } from '../../utils/recipe.models';
import { AuthStore } from '@app/data-access/stores/auth.store';
import { RecipeDetailStore } from './recipe-detail.store';
import { PaginationService } from '@app/data-access';

export type RecipeUserInteractionType = 'deleteDialog' | 'delete' | 'recommend';

@Component({
    selector: 'rcp-recipe-detail',
    templateUrl: './recipe-detail.component.html',
    styleUrl: './recipe-detail.component.scss',
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [RouterLink, ModalComponent],
    providers: [RecipeDetailStore],
})
export class RecipeDetailComponent implements OnInit {
    // services
    private recipeDetailStore = inject(RecipeDetailStore);
    protected authStore = inject(AuthStore);
    protected paginationService = inject(PaginationService<RecipeQuery>);

    // implicit input from routing
    @Input() id!: string;

    ngOnInit(): void {
        this.recipeDetailStore.loadRecipe(this.id);
    }

    onModalClosed(confirmation: boolean) {
        if (confirmation) {
            this.recipeDetailStore.deleteRecipe();
        }
        this.recipeDetailStore.closeModal();
    }

    isAlreadyRecommendedByCurrUser(): boolean {
        const recipe = this.recipeDetailStore.currRecipe();
        const currUserId = this.authStore.currUser()?.id;

        if (!recipe?.recommendList || !currUserId) {
            return false;
        }

        return recipe.recommendList?.includes(currUserId);
    }
}

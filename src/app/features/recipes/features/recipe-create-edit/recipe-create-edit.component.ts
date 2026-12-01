import { CommonModule } from '@angular/common';
import {
    Component,
    inject,
    Input,
    OnInit,
    ChangeDetectionStrategy,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { InputFieldComponent, InputTextareaComponent } from '@app/ui';
import { AlertService, PaginationService } from '@app/data-access';
import { catchError, EMPTY, exhaustMap, Observable, Subject, tap } from 'rxjs';
import { HttpErrorResponse } from '@angular/common/http';
import { RecipeService } from '../../data-access/recipe.service';
import { RecipeCreateItem, RecipeUpdateItem } from '../../utils/recipe.models';
import { IRecipeRes } from '../../utils/recipe.interface';

type RecipeUserInteractionType = 'create' | 'update';

@Component({
    selector: 'rcp-recipe-create-edit',
    templateUrl: './recipe-create-edit.component.html',
    styleUrl: './recipe-create-edit.component.scss',
    changeDetection: ChangeDetectionStrategy.OnPush,
    imports: [
        CommonModule,
        FormsModule,
        RouterModule,
        InputFieldComponent,
        InputTextareaComponent,
    ],
})
export class RecipeCreateEditComponent implements OnInit {
    // services
    private recipeService = inject(RecipeService);
    private alertService = inject(AlertService);
    protected paginationService = inject(PaginationService);
    private router = inject(Router);

    // user interaction
    private readonly userIteractionSubj: Subject<RecipeUserInteractionType> =
        new Subject();
    protected userIteraction$!: Observable<IRecipeRes>;
    private currInteraction!: RecipeUserInteractionType;
    protected allowedInteraction!: RecipeUserInteractionType;

    // main entity
    protected recipe!: IRecipeRes | RecipeCreateItem | RecipeUpdateItem;

    // implicit input from routing
    @Input() id!: string;

    ngOnInit(): void {
        const stateRecipe = history.state?.['recipe'];

        if (stateRecipe) {
            this.recipe = new RecipeUpdateItem(stateRecipe);
            this.allowedInteraction = 'update';
        } else if (this.id === 'add-new-entity') {
            this.recipe = new RecipeCreateItem();
            this.allowedInteraction = 'create';
        }

        this.userIteraction$ = this.getUserInteraction();
    }

    protected onButClick(action: RecipeUserInteractionType) {
        this.userIteractionSubj.next(action);
    }

    private getUserInteraction(): Observable<IRecipeRes> {
        return this.userIteractionSubj.asObservable().pipe(
            exhaustMap((action: RecipeUserInteractionType) => {
                if (!this.recipe) {
                    return EMPTY;
                }
                this.currInteraction = action;

                return this.getRequest(action).pipe(
                    tap(() => {
                        this.router.navigate(['/recipes'], {
                            queryParams:
                                this.paginationService.prevReqMetaData(),
                            queryParamsHandling: 'merge',
                        });
                        this.alertService.showAlert({
                            alert: `The recipe was successfully ${this.currInteraction}d!`,
                            type: 'success',
                        });
                    }),
                    catchError((err: HttpErrorResponse) => {
                        console.error('Recipe operation failed:', err);
                        this.alertService.showAlert({
                            alert: `Something went wrong and the recipe was not ${this.currInteraction}d!`,
                            type: 'danger',
                        });
                        return EMPTY;
                    }),
                );
            }),
        );
    }

    private getRequest(
        action: RecipeUserInteractionType,
    ): Observable<IRecipeRes> {
        switch (action) {
            case 'create':
                return this.recipeService.create(
                    this.recipe as RecipeCreateItem,
                );
            case 'update':
                return this.recipeService.update(
                    this.id,
                    this.recipe as RecipeUpdateItem,
                );
        }
    }
}

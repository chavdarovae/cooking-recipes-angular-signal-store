import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { toSignal } from '@angular/core/rxjs-interop';
import { filter, Observable, shareReplay, Subject, switchMap } from 'rxjs';
import {
    IRecipeCreateDTO,
    IRecipeRes,
    IRecipeUpdateDTO,
} from '../utils/recipe.interface';
import { IGenericListRes, IMetaDataListRes } from '@app/utils';
import { RecipeQuery } from '../utils/recipe.models';
import { environment } from '../../../../environments/environment.prod';
import { UtilService } from '@app/data-access/util-services/util.service';

@Injectable({
    providedIn: 'root',
})
export class RecipeService {
    private http = inject(HttpClient);
    private utilService = inject(UtilService);

    //auxiliary variables
    accountApi = environment.backendUrl + '/api/recipes';

    // service state recipe list
    private relaodRecipesSubj: Subject<RecipeQuery> = new Subject();
    recipes$: Observable<IGenericListRes<IRecipeRes>> = this.relaodRecipesSubj
        .asObservable()
        .pipe(
            switchMap((query: RecipeQuery) => {
                const params =
                    this.utilService.transformQueryIntoParams<RecipeQuery>(
                        query,
                    );

                return this.http.get<IGenericListRes<IRecipeRes>>(
                    this.accountApi,
                    { params },
                );
            }),
            shareReplay(),
        );
    recipesSig = toSignal(this.recipes$, {
        initialValue: {
            data: [] as IRecipeRes[],
            metaData: {} as IMetaDataListRes,
        },
    });

    // service state selected recipe
    private selectedRecipeSubj: Subject<string> = new Subject();
    private selectedRecipe$: Observable<IRecipeRes> = this.selectedRecipeSubj
        .asObservable()
        .pipe(
            filter((id: string) => !!id),
            switchMap((id: string) =>
                this.http.get<IRecipeRes>(`${this.accountApi}/${id}`),
            ),
        );
    selectedRecipeSig = toSignal(this.selectedRecipe$, { initialValue: null });

    reloadRecipes(query: RecipeQuery) {
        this.relaodRecipesSubj.next(query);
    }

    selectRecipe(id: string) {
        this.selectedRecipeSubj.next(id);
    }

    getRecipeById(id: string): Observable<IRecipeRes> {
        return this.http.get<IRecipeRes>(`${this.accountApi}/${id}`);
    }

    getAllRecipes(query: RecipeQuery): Observable<IGenericListRes<IRecipeRes>> {
        const params =
            this.utilService.transformQueryIntoParams<RecipeQuery>(query);

        return this.http.get<IGenericListRes<IRecipeRes>>(this.accountApi, {
            params,
        });
    }

    create(newRecipe: IRecipeCreateDTO): Observable<IRecipeRes> {
        return this.http.post<IRecipeRes>(this.accountApi, newRecipe);
    }

    update(id: string, updatedRecipe: IRecipeUpdateDTO) {
        return this.http.put<IRecipeRes>(
            `${this.accountApi}/${id}`,
            updatedRecipe,
        );
    }

    recommend(id?: string) {
        return this.http.get<IRecipeRes>(`${this.accountApi}/${id}/recommend`);
    }

    delete(id?: string) {
        return this.http.delete<any>(`${this.accountApi}/${id}`);
    }
}

import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import {
    IRecipeCreateDTO,
    IRecipeRes,
    IRecipeUpdateDTO,
} from '../utils/recipe.interface';
import { IGenericListRes } from '@app/utils';
import { RecipeQuery } from '../utils/recipe.models';
import { environment } from '../../../../environments/environment.prod';
import { UtilService } from '@app/data-access/util-services/util.service';

@Injectable({
    providedIn: 'root',
})
export class RecipeService {
    // constatns
    private readonly ACCOUNT_API_URL = environment.backendUrl + '/api/recipes';

    // services
    private http = inject(HttpClient);
    private utilService = inject(UtilService);

    getAll(query: RecipeQuery): Observable<IGenericListRes<IRecipeRes>> {
        const params =
            this.utilService.transformQueryIntoParams<RecipeQuery>(query);

        return this.http.get<IGenericListRes<IRecipeRes>>(
            this.ACCOUNT_API_URL,
            {
                params,
            },
        );
    }

    getById(id: string): Observable<IRecipeRes> {
        return this.http.get<IRecipeRes>(`${this.ACCOUNT_API_URL}/${id}`);
    }

    create(newRecipe: IRecipeCreateDTO): Observable<IRecipeRes> {
        return this.http.post<IRecipeRes>(this.ACCOUNT_API_URL, newRecipe);
    }

    update(id: string, updatedRecipe: IRecipeUpdateDTO) {
        return this.http.put<IRecipeRes>(
            `${this.ACCOUNT_API_URL}/${id}`,
            updatedRecipe,
        );
    }

    recommend(id?: string) {
        return this.http.get<IRecipeRes>(
            `${this.ACCOUNT_API_URL}/${id}/recommend`,
        );
    }

    delete(id?: string) {
        return this.http.delete<any>(`${this.ACCOUNT_API_URL}/${id}`);
    }
}

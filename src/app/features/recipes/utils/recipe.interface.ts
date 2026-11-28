import { IGenericListRes } from '@app/utils';
import { RecipeQuery } from './recipe.models';
import { ParamMap } from '@angular/router';

export interface IRecipeRes {
    id: string;
    title: string;
    ingredients: string;
    instructions: string;
    description: string;
    image: string;
    recommendList?: string[];
    owner: string;
}

export type RecipeCreateType = Omit<IRecipeRes, 'id' | 'owner'>;
export type RecipeUpdateType = Omit<IRecipeRes, 'owner'>;

export interface RecipesStateInterface {
    recipeRes: IGenericListRes<IRecipeRes>;
    error: string | null;
    isLoading: boolean;
    queryParams: ParamMap | undefined;
}

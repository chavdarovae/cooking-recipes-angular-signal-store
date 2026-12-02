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

export interface IRecipeCreateDTO {
    title: string;
    ingredients: string;
    instructions: string;
    description: string;
    image: string;
}

export interface IRecipeUpdateDTO {
    id: string;
    title: string;
    ingredients: string;
    instructions: string;
    description: string;
    image: string;
}

export type RecipeCreateType = Omit<IRecipeRes, 'id' | 'owner'>;
export type RecipeUpdateType = Omit<IRecipeRes, 'owner'>;

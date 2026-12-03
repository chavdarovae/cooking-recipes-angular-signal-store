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

export type IRecipeCreateDTO = Omit<
    IRecipeRes,
    'id' | 'owner' | 'recommendList'
>;

export type IRecipeUpdateDTO = Omit<IRecipeRes, 'owner' | 'recommendList'>;

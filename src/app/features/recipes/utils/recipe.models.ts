import { MetaDataReqModel } from '@app/utils/models/generic.models';
import {
    IRecipeCreateDTO,
    IRecipeRes,
    IRecipeUpdateDTO,
} from './recipe.interface';

export class RecipeCreateEditModel {
    id?: string;
    title: string;
    ingredients: string;
    instructions: string;
    description: string;
    image: string;

    constructor(recipe?: IRecipeRes) {
        const { id, title, ingredients, instructions, description, image } =
            recipe ?? {};

        this.id = id;
        this.title = title ?? '';
        this.ingredients = ingredients ?? '';
        this.instructions = instructions ?? '';
        this.description = description ?? '';
        this.image = image ?? '';
    }

    toCreateDTO(): IRecipeCreateDTO {
        return {
            title: this.title,
            ingredients: this.ingredients,
            instructions: this.instructions,
            description: this.description,
            image: this.image,
        };
    }

    toUpdateDTO(): IRecipeUpdateDTO {
        return {
            id: this.id!,
            title: this.title,
            ingredients: this.ingredients,
            instructions: this.instructions,
            description: this.description,
            image: this.image,
        };
    }
}

export class RecipeQuery extends MetaDataReqModel {
    search?: string;
    owner?: string;

    constructor(
        page?: string | number,
        pageSize?: string | number,
        sort?: string,
        search?: string,
        owner?: string,
    ) {
        super(page, pageSize, sort);
        this.search = search;
        this.owner = owner;
    }
}

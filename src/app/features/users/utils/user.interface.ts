import { UserRolesEnum } from '@app/utils';

export interface IUserRes {
    id: string;
    username: string;
    email: string;
    role: UserRolesEnum;
}

export interface IUserCreateDTO extends Omit<IUserRes, 'id'> {
    password: string;
}

export type IUserUpdateDTO = IUserRes;

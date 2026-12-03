import { UserRolesEnum } from '../enums/user.enums';

export interface IAccountRes {
    id: string;
    username: string;
    email: string;
    role: UserRolesEnum;
}

export type IAccountCreate = IAccountRes & {
    password: string;
};

export type IAccountLogin = Omit<IAccountRes, 'id' | 'role'>;

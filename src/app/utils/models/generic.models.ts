import { HttpParams } from '@angular/common/http';
import { PAGINATION } from '../constants/gengeral.constants';

export class MetaDataReqModel {
    page: number;
    pageSize: number;
    sort?: string;

    constructor(
        page?: string | number,
        pageSize?: string | number,
        sort?: string,
    ) {
        this.page = MetaDataReqModel.toNumber(page, 1);
        this.pageSize = MetaDataReqModel.toNumber(
            pageSize,
            PAGINATION.pageSize,
        );
        this.sort = sort;
    }

    private static toNumber(
        value: string | number | undefined,
        fallback: number,
    ): number {
        if (value === undefined || value === null) return fallback;
        const num = typeof value === 'string' ? Number(value) : value;
        return Number.isFinite(num) && num > 0 ? num : fallback;
    }

    public static transformQueryIntoParams<T extends MetaDataReqModel>(
        query: T,
    ): HttpParams {
        let params = new HttpParams();
        for (const key in query) {
            if (!Object.hasOwn(query, key)) continue;

            const value = query[key];

            if (!['string', 'number', 'boolean'].includes(typeof value))
                continue;

            params = params.append(key, String(value));
        }
        return params;
    }
}

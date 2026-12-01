import { computed, DOCUMENT, inject, Injectable, signal } from '@angular/core';
import { MetaDataReqModel } from '@app/utils/models/generic.models';

@Injectable({
    providedIn: 'root',
})
export class PaginationService<T extends MetaDataReqModel> {
    private readonly document = inject(DOCUMENT);
    private readonly storageKey = 'rcpListMetaData';

    private readonly _requestMetaData = signal<T | null>(null);
    readonly prevReqMetaData = computed(() => this._requestMetaData());

    constructor() {
        this.restoreFromStorage();
    }

    init(key: string): void {
        this.setStorageKey(key);
        this.restoreFromStorage();
    }

    setStorageKey(key: string): void {
        (this as unknown as { storageKey: string }).storageKey = key;
    }

    persistMetaData(metaData: T): void {
        this._requestMetaData.set(metaData);

        const storage = this.getSessionStorage();
        if (!storage) {
            return;
        }

        storage.setItem(this.storageKey, JSON.stringify(metaData));
    }

    clearMetaData(): void {
        this._requestMetaData.set(null);
        this.getSessionStorage()?.removeItem(this.storageKey);
    }

    private isMetaDataReq(obj: unknown): obj is T {
        if (typeof obj !== 'object' || obj === null) {
            return false;
        }

        const candidate = obj as Record<string, unknown>;
        return (
            typeof candidate['page'] === 'number' &&
            typeof candidate['pageSize'] === 'number'
        );
    }

    private restoreFromStorage(): void {
        const storage = this.getSessionStorage();
        if (!storage) {
            return;
        }

        const rawListMetaData = storage.getItem(this.storageKey);
        if (!rawListMetaData) {
            this._requestMetaData.set(null);
            return;
        }

        try {
            const parsedMetaData: unknown = JSON.parse(rawListMetaData);
            if (!this.isMetaDataReq(parsedMetaData)) {
                storage.removeItem(this.storageKey);
                this._requestMetaData.set(null);
                return;
            }

            this._requestMetaData.set(parsedMetaData);
        } catch {
            storage.removeItem(this.storageKey);
            this._requestMetaData.set(null);
        }
    }

    private getSessionStorage(): Storage | null {
        return this.document.defaultView?.sessionStorage ?? null;
    }
}

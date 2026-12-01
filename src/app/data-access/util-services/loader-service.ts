import { Injectable, WritableSignal, computed, signal } from '@angular/core';

@Injectable({
    providedIn: 'root',
})
export class LoaderService {
    private _isLoading = signal<boolean>(false);
    isLoading = computed(() => this._isLoading());

    showLoader() {
        this._isLoading.set(true);
    }

    hideLoader() {
        this._isLoading.set(false);
    }
}

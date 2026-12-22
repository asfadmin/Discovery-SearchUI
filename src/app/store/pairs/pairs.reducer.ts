import {
  patchState,
  signalStore,
  withState,
  withMethods,
  withHooks,
  withComputed,
} from '@ngrx/signals';
import { computed, inject } from '@angular/core';

import { PairSelectionProduct } from '@models/pair-selection.model';
import { PairSelectionResponse, SearchActionType } from '@store/search';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';
import { Actions, ofType } from '@ngrx/effects';
import { CMRProduct } from '@models';

export const PairsStore = signalStore(
  { providedIn: 'root' },
  withState<{
    customPairs: any[];
    inputId: string;
    products: any[]; // this will eventually be a slimmed down version of CMRProduct for just sbas/baseline interactions
  }>({
    customPairs: [],
    products: [],
    inputId: '',
  }),
  withMethods((store) => ({
    setCustomPairs(newPairs: PairSelectionProduct[]): void {
      patchState(store, { customPairs: newPairs });
    },
    setProducts(newProducts: CMRProduct[]): void {
      patchState(store, { products: newProducts });
    },
    addCustomPair(pair: PairSelectionProduct): void {
      patchState(store, { customPairs: [...store.customPairs(), pair] });
    },
    setId(id: string): void {
      patchState(store, { inputId: id });
    },
    reset: () =>
      patchState(store, {
        products: [],
        inputId: '',
      }),
  })),
  withComputed(({ products, inputId }) => ({
    productCount: computed(() => products().length),
    pairs: computed(() => {
      return [];
    }),
  })),
  withHooks({
    onInit(store, actions$ = inject(Actions)) {
      actions$
        .pipe(
          ofType<PairSelectionResponse>(
            SearchActionType.PAIR_SELECTION_RESPONSE,
          ),
          takeUntilDestroyed(),
        )
        .subscribe(
          // (a) => console.log('recieved in the pair reducer thing'),
          (response) =>
            store.setProducts(
              response.payload.files /* map to PairSelectionProduct */,
            ),
        );

      actions$
        .pipe(
          ofType(
            SearchActionType.CLEAR_SEARCH,
            SearchActionType.SET_SEARCH_TYPE,
          ),
          takeUntilDestroyed(),
        )
        .subscribe(() => store.reset());
    },
  }),
);

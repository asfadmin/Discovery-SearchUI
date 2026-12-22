import { Component, inject, input, OnDestroy, OnInit } from '@angular/core';
import { Store } from '@ngrx/store';
import { Observable, Subject } from 'rxjs';
import { SubSink } from 'subsink';

import * as models from '@models';
import { ScenesService, ScreenSizeService } from '@services';
import { AppState } from '@store';
import * as scenesStore from '@store/scenes';

import { ScenesListComponent } from '../scenes-list/scenes-list.component';
import { ScenesListHeaderComponent } from '../scenes-list-header/scenes-list-header.component';
import { MatListModule } from '@angular/material/list';
import { MatCard, MatCardSubtitle } from '@angular/material/card';
import { NgClass } from '@angular/common';
import { BaselineChartComponent } from '@components/baseline-chart';
import { MatIcon } from '@angular/material/icon';
import { TranslatePipe } from '@ngx-translate/core';
import {
  MatButtonToggle,
  MatButtonToggleGroup,
} from '@angular/material/button-toggle';
import { SBASChartComponent } from '@components/sbas-chart';
import { SbasSlidersComponent } from '../sbas-results-menu/sbas-sliders/sbas-sliders.component';
import { SbasSlidersTwoComponent } from '../sbas-results-menu/sbas-sliders-two/sbas-sliders-two.component';

@Component({
  selector: 'app-pair-selection-results-menu',
  imports: [
    ScenesListHeaderComponent,
    ScenesListComponent,
    MatListModule,
    MatCard,
    MatCardSubtitle,
    NgClass,
    BaselineChartComponent,
    MatIcon,
    TranslatePipe,
    MatButtonToggle,
    MatButtonToggleGroup,
    SBASChartComponent,
    SbasSlidersComponent,
    SbasSlidersTwoComponent,
  ],
  templateUrl: './pair-selection-results-menu.component.html',
  styleUrls: [
    './pair-selection-results-menu.component.scss',
    '../results-menu.component.scss',
    '../sbas-results-menu/sbas-results-menu.component.scss',
  ],
})
export class PairSelectionResultsMenuComponent implements OnInit, OnDestroy {
  private store$ = inject<Store<AppState>>(Store);
  private screenSize = inject(ScreenSizeService);
  private scenesService = inject(ScenesService);

  readonly resize$ = input<Observable<void>>();

  public selectedProducts$ = this.store$.select(
    scenesStore.getSelectedSceneProducts,
  );
  public scenesLength;
  public breakpoint: models.Breakpoints;
  public breakpoints = models.Breakpoints;

  private subs = new SubSink();
  public isBaseline = true;
  public zoomInChart$ = new Subject<void>();
  public zoomOutChart$ = new Subject<void>();
  public zoomToFitChart$ = new Subject<void>();

  ngOnInit() {
    this.subs.add(
      this.screenSize.breakpoint$.subscribe(
        (breakpoint) => (this.breakpoint = breakpoint),
      ),
    );
    this.subs.add(
      this.scenesService.scenes$.subscribe(
        (scenes) => (this.scenesLength = scenes.length),
      ),
    );
  }

  public onToggleFiltersMenu() {
    return;
  }

  public switch() {
    this.isBaseline = !this.isBaseline;
  }

  ngOnDestroy() {
    this.subs.unsubscribe();
  }
}

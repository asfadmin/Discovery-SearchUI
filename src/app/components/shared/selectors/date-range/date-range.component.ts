import { NgClass } from '@angular/common';
import {
  Component,
  OnInit,
  OnDestroy,
  inject,
  effect,
  input,
  output,
  computed,
} from '@angular/core';
import {
  UntypedFormGroup,
  UntypedFormControl,
  FormsModule,
  ReactiveFormsModule,
} from '@angular/forms';
import { DateAdapter } from '@angular/material/core';
import {
  MatDatepickerInputEvent,
  MatDatepickerInput,
  MatDatepickerToggle,
  MatDatepicker,
} from '@angular/material/datepicker';
import {
  MatFormField,
  MatLabel,
  MatInput,
  MatHint,
  MatSuffix,
} from '@angular/material/input';
import { Store } from '@ngrx/store';
import { TranslateModule } from '@ngx-translate/core';
import moment from 'moment';
import { Subject } from 'rxjs';
import { tap, delay, map } from 'rxjs/operators';
import { SubSink } from 'subsink';

import * as models from '@models';
import {
  AsfLanguageService,
  NotificationService,
  ScreenSizeService,
} from '@services';
import { AppState } from '@store';
import * as uiStore from '@store/ui';

@Component({
  selector: 'app-date-range',
  templateUrl: './date-range.component.html',
  styleUrls: ['./date-range.component.scss'],
  imports: [
    FormsModule,
    ReactiveFormsModule,
    NgClass,
    MatFormField,
    MatLabel,
    MatInput,
    MatDatepickerInput,
    MatHint,
    MatDatepickerToggle,
    MatSuffix,
    MatDatepicker,
    TranslateModule,
  ],
})
export class DateRangeComponent implements OnInit, OnDestroy {
  private notificationService = inject(NotificationService);
  private dateAdapter = inject<DateAdapter<any>>(DateAdapter);
  private screenSize = inject(ScreenSizeService);
  private store$ = inject<Store<AppState>>(Store);
  private language = inject(AsfLanguageService);

  public dateRangeForm = new UntypedFormGroup({
    StartDateControl: new UntypedFormControl(),
    EndDateControl: new UntypedFormControl(),
  });

  readonly minDate = input<Date>();
  readonly maxDate = input<Date>();
  readonly startDate = input<Date>();
  readonly endDate = input<Date>();
  readonly newStart = output<Date>();
  readonly newEnd = output<Date>();
  readonly startDateError = output<void>();
  readonly endDateError = output<void>();

  readonly pickerMinDate = computed(() => this.toPickerDate(this.minDate()));
  readonly pickerMaxDate = computed(() => this.toPickerDate(this.maxDate()));
  readonly pickerStartDate = computed(() =>
    this.toPickerDate(this.startDate()),
  );
  readonly pickerEndDate = computed(() => this.toPickerDate(this.endDate()));

  public startDateErrors$ = new Subject<void>();
  public endDateErrors$ = new Subject<void>();
  public invalidDateError$ = new Subject<UntypedFormControl>();
  public isStartError = false;
  public isEndError = false;
  private subs = new SubSink();

  public breakpoint: models.Breakpoints;
  public breakpoints = models.Breakpoints;
  public currentLanguage = this.store$.selectSignal(uiStore.getCurrentLanguage);

  constructor() {
    effect(() => {
      this.setCalLang(this.currentLanguage());
    });
  }

  ngOnInit(): void {
    this.screenSize.breakpoint$.subscribe(
      (breakpoint) => (this.breakpoint = breakpoint),
    );

    this.dateAdapter.setLocale(moment.locale());

    const startDate = this.pickerStartDate();
    // eslint-disable-next-line no-constant-binary-expression
    if (!!startDate && startDate !== new Date()) {
      this.dateRangeForm.patchValue({
        StartDateControl: startDate,
      });
    }
    const endDate = this.pickerEndDate();
    if (endDate) {
      this.dateRangeForm.patchValue({
        EndDateControl: endDate,
      });
    }

    this.handleDateErrors();
  }

  public reset() {
    this.dateRangeForm.reset();
  }

  public onStartDateChange(e: MatDatepickerInputEvent<Date>): void {
    this.dateAdapter.setLocale(moment.locale());
    if (!this.startControl.valid || !e.value) {
      if (this.isInvalidDateError(this.startControl)) {
        this.invalidDateError$.next(this.startControl);
      } else {
        this.startDateErrors$.next();
      }

      return;
    }

    const momentDate = moment(new Date(e.value)).utc(true).startOf('day');
    const date = this.toJSDate(momentDate);
    this.newStart.emit(date);
  }

  public onEndDateChange(e: MatDatepickerInputEvent<Date>): void {
    this.dateAdapter.setLocale(moment.locale());
    if (!this.endControl.valid || !e.value) {
      if (this.isInvalidDateError(this.endControl)) {
        this.invalidDateError$.next(this.endControl);
      } else {
        this.endDateErrors$.next();
      }

      return;
    }
    const date = this.endDateFormat(new Date(e.value));
    this.newEnd.emit(date);
  }

  private isInvalidDateError(control: UntypedFormControl) {
    return !!control.errors?.matDatepickerParse;
  }

  private get startControl() {
    return this.dateRangeForm.controls[
      'StartDateControl'
    ] as UntypedFormControl;
  }

  private get endControl() {
    return this.dateRangeForm.controls['EndDateControl'] as UntypedFormControl;
  }

  private endDateFormat(date: Date) {
    const endDate = moment(new Date(date)).utc(true).endOf('day');
    return this.toJSDate(endDate);
  }

  private toJSDate(date: moment.Moment) {
    return new Date(date.toDate());
  }

  private toPickerDate(date: Date) {
    return date ? moment.utc(date).local(true).toDate() : date;
  }

  private handleDateErrors(): void {
    this.subs.add(
      this.startDateErrors$
        .pipe(
          tap((_) => {
            this.isStartError = true;
            this.onSetError(this.startControl);
            this.startDateError.emit();
          }),
          delay(820),
        )
        .subscribe((_) => {
          this.isStartError = false;
          this.startControl.setErrors(null);
        }),
    );

    this.subs.add(
      this.endDateErrors$
        .pipe(
          tap((_) => {
            this.isEndError = true;
            this.onSetError(this.endControl);
            this.endDateError.emit();
          }),
          delay(820),
        )
        .subscribe((_) => {
          this.isEndError = false;
          this.endControl.setErrors(null);
        }),
    );

    this.subs.add(
      this.invalidDateError$
        .pipe(
          map((control) => ({
            name: Object.keys(this.dateRangeForm.controls).find(
              (key) => this.dateRangeForm.controls[key] === control,
            ),
            control,
          })),
          tap(({ name, control }) => {
            this.notificationService.error(
              '',
              this.language.translate.instant('NOT_A_VALID_DATE'),
            );
            this.onSetErrorState(name, false);
            this.onSetError(control);
          }),
          delay(820),
        )
        .subscribe(({ name, control }) => {
          this.onSetErrorState(name, false);
          control.setErrors(null);
        }),
    );
  }

  private onSetError(control: UntypedFormControl) {
    control.reset();
    control.setErrors({ incorrect: true });
  }

  private onSetErrorState(controlName: string, value: boolean) {
    if (controlName === 'StartDateControl') {
      this.isStartError = value;
    } else if (controlName === 'EndDateControl') {
      this.isEndError = value;
    }
  }

  getDateFormatString(): string {
    const locale = moment.locale();
    if (locale === 'en') {
      return 'MM/DD/YYYY';
    } else if (locale === 'es') {
      return 'DD/MM/YYYY';
    }
    return '';
  }

  setCalLang(language) {
    if (!language) {
      this.dateAdapter.setLocale('en');
    } else {
      this.dateAdapter.setLocale(language);
    }
  }

  ngOnDestroy() {
    this.subs.unsubscribe();
  }
}

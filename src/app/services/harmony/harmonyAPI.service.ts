import {
  HttpClient,
  HttpHeaders,
  HttpParameterCodec,
  HttpParams,
} from '@angular/common/http';
import { Injectable, computed, inject } from '@angular/core';
import { Store } from '@ngrx/store';
import { firstValueFrom, Observable } from 'rxjs';

import { HarmonyJob, HarmonyJobParameters, HarmonyJobsResp } from '@models';
import { AppState } from '@store';
import * as userStore from '@store/user';

const HARMONY_URL = 'https://harmony.earthdata.nasa.gov';
const HARMONY_JOBS_URL = `${HARMONY_URL}/jobs`;
const HARMONY_SUBMIT_JOB_URL = (collectionId: string) =>
  `${HARMONY_URL}/${collectionId}/ogc-api-coverages/1.0.0/collections/parameter_vars/coverage/rangeset`;
const HARMONY_JOB_URL = (jobId: string) => `${HARMONY_JOBS_URL}/${jobId}`;

// Angular's default codec leaves characters like , + & = unescaped in values and get jobs escapes commas.
// https://harmony.earthdata.nasa.gov/docs#getting-the-list-of-jobs-for-a-user
const strictCodec: HttpParameterCodec = {
  encodeKey: (k) => encodeURIComponent(k),
  encodeValue: (v) => encodeURIComponent(v),
  decodeKey: (k) => decodeURIComponent(k),
  decodeValue: (v) => decodeURIComponent(v),
};

@Injectable({ providedIn: 'root' })
export class HarmonyAPIService {
  private http = inject(HttpClient);
  private token = inject<Store<AppState>>(Store).selectSignal(
    userStore.getUserEDLToken,
  );

  hasToken = computed(() => (this.token() ? true : false));

  async submitHarmonyJob(
    parameters: HarmonyJobParameters,
  ): Promise<HarmonyJob> {
    if (!parameters) {
      throw Error('submitHarmonyJob called with falsey parameters object.');
    }

    let httpParams = new HttpParams({ encoder: strictCodec })
      .set(
        'variable',
        Array.isArray(parameters.variables)
          ? parameters.variables.join(',')
          : parameters.variables,
      )
      .set('granuleName', parameters.granuleName)
      .set('format', parameters.format)
      .set('forceAsync', parameters.forceAsync);

    if (parameters.outputCrs) {
      httpParams = httpParams.set('outputCrs', parameters.outputCrs);
    }

    if (parameters.boundingBox) {
      httpParams = httpParams
        .append(
          'subset',
          `lon(${parameters.boundingBox[0]}:${parameters.boundingBox[2]})`,
        )
        .append(
          'subset',
          `lat(${parameters.boundingBox[1]}:${parameters.boundingBox[3]})`,
        );
    }

    return firstValueFrom(
      this.get<HarmonyJob>(
        HARMONY_SUBMIT_JOB_URL(parameters.collectionID),
        this.token(),
        httpParams,
      ),
    );
  }

  async getJobs(page: number, label: string): Promise<HarmonyJobsResp> {
    if (page === 0) {
      return;
    }

    let httpParams = new HttpParams({ encoder: strictCodec }).set('page', page);
    if (label) {
      httpParams = httpParams.set('label', label);
    }
    return firstValueFrom(
      this.get<HarmonyJobsResp>(HARMONY_JOBS_URL, this.token(), httpParams),
    );
  }

  async getHarmonyJob(id: string) {
    if (!id) {
      throw Error('submitHarmonyJob called with falsey id.');
    }

    return firstValueFrom(
      this.get<HarmonyJob>(HARMONY_JOB_URL(id), this.token()),
    );
  }

  private get<T>(
    url: string,
    token: string,
    params?: HttpParams,
  ): Observable<T> {
    if (!token) {
      throw new Error(
        'Attempted to access Harmony API, but no token was provided.',
      );
    }

    return this.http.get<T>(url, {
      headers: new HttpHeaders({
        Accept: 'application/json',
        Authorization: `Bearer ${token}`,
      }),
      params,
      withCredentials: false,
    });
  }
}

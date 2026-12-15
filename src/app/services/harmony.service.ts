import {
  HttpClient,
  HttpHeaders,
  HttpParameterCodec,
  HttpParams,
} from '@angular/common/http';
import { Injectable, inject } from '@angular/core';
import { Store } from '@ngrx/store';
import { firstValueFrom, Observable } from 'rxjs';

import { HarmonyJob, HarmonyJobParameters, HarmonyJobsResp } from '@models';
import { AppState } from '@store';
import * as userStore from '@store/user';

const HARMONY_URL = 'https://harmony.earthdata.nasa.gov';
const HARMONY_JOBS_URL = `${HARMONY_URL}/jobs`;
const HARMONY_SUBMIT_JOB_URL = (collectionId) =>
  `${HARMONY_URL}/${collectionId}/ogc-api-coverages/1.0.0/collections/parameter_vars/coverage/rangeset`;
const HARMONY_JOB_URL = (jobId) => `${HARMONY_JOBS_URL}/${jobId}`;

// Angular's default codec leaves characters like , + & = unescaped in values and get jobs escapes commas.
// https://harmony.earthdata.nasa.gov/docs#getting-the-list-of-jobs-for-a-user
const strictCodec: HttpParameterCodec = {
  encodeKey: (k) => encodeURIComponent(k),
  encodeValue: (v) => encodeURIComponent(v),
  decodeKey: (k) => decodeURIComponent(k),
  decodeValue: (v) => decodeURIComponent(v),
};

@Injectable({ providedIn: 'root' })
export class HarmonyService {
  private http = inject(HttpClient);
  private token = inject<Store<AppState>>(Store).selectSignal(
    userStore.getUserEDLToken,
  );

  getJobs$(token: string, label?: string): Observable<HarmonyJobsResp> {
    const params = label
      ? new HttpParams({ encoder: strictCodec }).set('label', label)
      : new HttpParams({ encoder: strictCodec });

    return this.get<HarmonyJobsResp>(HARMONY_JOBS_URL, token, params);
  }

  getPage$(pageUrl: string, token: string): Observable<HarmonyJobsResp> {
    return this.get<HarmonyJobsResp>(pageUrl, token);
  }

  getJob$(jobId: string, token: string): Observable<HarmonyJob> {
    return this.get<HarmonyJob>(`${HARMONY_JOBS_URL}/${jobId}`, token);
  }

  submitJob(parameters: HarmonyJobParameters): Promise<HarmonyJob> {
    let params = new HttpParams({ encoder: strictCodec })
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
      params = params.set('outputCrs', parameters.outputCrs);
    }

    if (parameters.boundingBox) {
      params = params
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
        params,
      ),
    );
  }

  getJob(id: string): Promise<HarmonyJob> {
    return firstValueFrom(
      this.get<HarmonyJob>(HARMONY_JOB_URL(id), this.token()),
    );
  }

  private get<T>(
    url: string,
    token: string,
    params?: HttpParams,
  ): Observable<T> {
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

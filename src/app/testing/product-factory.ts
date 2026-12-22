import { createHash } from 'crypto';

import moment from 'moment';

import {
  CMRProduct,
  CMRProductMetadata,
  FlightDirection,
  Dataset,
  Hyp3Job,
  Hyp3JobStatusCode,
} from '@models';
import {
  airsar,
  alos,
  ers,
  jers_1,
  radarsat_1,
  seasat,
  sentinel_1,
  smap,
  uavsar,
  beta,
  sirc,
  avnir,
  sentinel_1_bursts,
  opera_s1,
  nisar,
  alos_2,
  tropo,
} from '@models/datasets';

function createProduct(product: CMRProduct): CMRProduct {
  return product;
}

export class ProductFactory {
  withBasicInfo(name: string): NestedProductFactory {
    return new NestedProductFactory(
      createProduct({
        name: name,
        productTypeDisplay: '',
        productTypeGroup: '',
        file: '',
        id: '',
        downloadUrl: '',
        bytes: 100 * 1000000,
        dataset: 'SENTINEL-1',
        browses: [],
        thumbnail:
          'https://datapool.asf.alaska.edu/BROWSE/SC/S1C_IW_GRDH_1SDV_20260529T164032_20260529T164054_007871_010017_2BB7.jpg',
        groupId: '',
        isDummyProduct: false,
        metadata: {
          date: moment(),
          stopDate: moment().add(2),
          polygon: '',

          productType: '',
          beamMode: '',
          polarization: '',
          flightDirection: FlightDirection.ASCENDING,

          path: 0,
          frame: 0,
          absoluteOrbit: [],

          collectionName: '',
          collectionID: '',

          stackSize: 0,
          faradayRotation: 0,
          offNadirAngle: 0,
          instrument: '',
          pointingAngle: '',
          missionName: '',
          flightLine: '',
          perpendicular: 0,
          temporal: 0,
          canInSAR: false,
          burst: undefined,
          opera: undefined,
          nisar: undefined,
          fileName: '',
          job: undefined,
          pgeVersion: '',
          subproducts: [],
          parentID: '',
          ariaVersion: '',
        },
      }),
    );
  }
}

class SplitPartial {
  productPart?: Partial<Omit<CMRProduct, 'metadata'>>;
  metadataPart?: Partial<CMRProductMetadata>;
}

function _hash(x: any): number {
  return Buffer.from(
    createHash('sha256').update(JSON.stringify(x)).digest('base64'),
    'base64',
  ).readUint32BE(0);
}

export class NestedProductFactory {
  constructor(
    private _product: Readonly<CMRProduct>,
    private _partials: SplitPartial[] = [{}],
  ) {
    this._product = _product;
    this._partials = _partials.sort((x, y) => _hash(x) - _hash(y));
  }

  build() {
    const extendChoice = this._partials.pop();
    if (extendChoice === undefined) {
      return null;
    }

    return this.withProduct(extendChoice.productPart).withMetadata(
      extendChoice.metadataPart,
    )._product;
  }

  choose(n: number) {
    return Array.from({ length: n }, () => this.build());
  }

  withAllDatasets(): NestedProductFactory {
    const datasets = [
      'NISAR',
      'Sentinel-1',
      'S1 Bursts',
      'OPERA-S1',
      'TROPO',
      'ALOS-2',
      'ALOS PALSAR',
      'ALOS AVNIR-2',
      'SIR-C',
      'ARIA S1 GUNW',
      'SMAP',
      'UAVSAR',
      'RADARSAT-1',
      'ERS',
      'JERS-1',
      'AIRSAR',
      'SEASAT',
    ];

    return this.withProducts(
      datasets.map((dataset) => {
        return { dataset: dataset };
      }),
    );
  }

  withDatasetFull(dataset: Dataset): NestedProductFactory {
    const partials: SplitPartial[] = [];

    const baseProductPart: Partial<CMRProduct> = {
      dataset: dataset.apiValue.dataset,
    };

    for (const productType of dataset.productTypes) {
      for (const beamMode of dataset.beamModes) {
        for (const polarization of dataset.polarizations) {
          for (const flightDirection of Object.values(FlightDirection)) {
            if ('instruments' in dataset) {
              for (const instrument of dataset.instruments) {
                partials.push({
                  productPart: baseProductPart,
                  metadataPart: {
                    productType: productType.apiValue,
                    beamMode: beamMode,
                    polarization: polarization,
                    instrument: instrument.apiValue,
                    flightDirection: flightDirection,
                  },
                });
              }
            } else {
              partials.push({
                productPart: baseProductPart,
                metadataPart: {
                  productType: productType.apiValue,
                  beamMode: beamMode,
                  polarization: polarization,
                  flightDirection: flightDirection,
                },
              });
            }
          }
        }
      }
    }

    if (partials.length === 0) {
      return this._extendWith(baseProductPart);
    }

    return this._withSplitPartials(partials);
  }

  withAllDatasetsFull(): NestedProductFactory {
    const partials: SplitPartial[] = [];

    const datasets = [
      airsar,
      alos,
      ers,
      jers_1,
      radarsat_1,
      seasat,
      sentinel_1,
      smap,
      uavsar,
      beta,
      sirc,
      avnir,
      sentinel_1_bursts,
      opera_s1,
      nisar,
      alos_2,
      tropo,
    ];

    for (const dataset of datasets) {
      partials.push(...this.withDatasetFull(dataset)._partials);
    }

    return this._withSplitPartials(partials);
  }

  withBytesRange(
    count: number,
    low = 0,
    high = 100 * 1000000,
  ): NestedProductFactory {
    const stride = Math.floor((high - low) / count);
    const bytes = [...Array(count).keys()].map((v) => {
      return { bytes: stride * v + low };
    });

    return this.withProducts(bytes);
  }

  withProducts(
    partials: Iterable<Partial<Omit<CMRProduct, 'metadata'>>>,
  ): NestedProductFactory {
    const newPartials: SplitPartial[] = [];

    for (const partial of this._partials) {
      for (const newPartial of partials) {
        newPartials.push({
          productPart: { ...partial.productPart, ...newPartial },
          metadataPart: partial.metadataPart,
        });
      }
    }

    return new NestedProductFactory(
      {
        ...this._product,
      },
      [...this._partials, ...newPartials],
    );
  }

  withMetadatas(
    partials: Iterable<Partial<CMRProductMetadata>>,
  ): NestedProductFactory {
    const newPartials: {
      productPart?: Partial<Omit<CMRProduct, 'metadata'>>;
      metadataPart?: Partial<CMRProductMetadata>;
    }[] = [];

    for (const partial of this._partials) {
      for (const newPartial of partials) {
        newPartials.push({
          productPart: partial.productPart,
          metadataPart: { ...partial.metadataPart, ...newPartial },
        });
      }
    }

    return new NestedProductFactory(
      {
        ...this._product,
      },
      [...this._partials, ...newPartials],
    );
  }

  _withSplitPartials(
    splitPartials: Iterable<SplitPartial>,
  ): NestedProductFactory {
    const newPartials: SplitPartial[] = [];

    for (const partial of this._partials) {
      for (const newPartial of splitPartials) {
        newPartials.push({
          productPart: { ...partial.productPart, ...newPartial.productPart },
          metadataPart: { ...partial.metadataPart, ...newPartial.metadataPart },
        });
      }
    }

    return new NestedProductFactory(
      {
        ...this._product,
      },
      [...this._partials, ...newPartials],
    );
  }

  withProduct(
    partial: Partial<Omit<CMRProduct, 'metadata'>>,
  ): NestedProductFactory {
    return this._extendWith(partial);
  }

  withMetadata(partial: Partial<CMRProductMetadata>): NestedProductFactory {
    return this._extendWithMetadata(partial);
  }

  private _extendWith(product: Partial<Omit<CMRProduct, 'metadata'>>) {
    return new NestedProductFactory(
      {
        ...this._product,
        ...product,
      },
      this._partials,
    );
  }

  private _extendWithMetadata(productMetadata: Partial<CMRProductMetadata>) {
    return new NestedProductFactory(
      {
        ...this._product,
        metadata: {
          ...this._product.metadata,
          ...productMetadata,
        },
      },
      this._partials,
    );
  }
}

export const productFactory = new ProductFactory();

export const buildCMRProduct = (product?: Partial<CMRProduct>): CMRProduct => {
  const base = productFactory.withBasicInfo('').build();
  const metadata = {
    ...base.metadata,
    ...(product?.metadata ?? {}),
  };

  return {
    ...base,
    ...product,
    metadata: {
      ...metadata,
    },
  };
};

export const buildOnDemandJob = (
  job?: Partial<Hyp3Job>,
  product?: Partial<CMRProduct>,
): CMRProduct => {
  const baseProduct = buildCMRProduct(product);

  const now = moment();
  const baseJob = {
    browse_images: [],
    name: '',
    expiration_time: now.clone().add(1, 'week'),
    files: [],
    job_id: '',
    job_parameters: {
      reference: [],
      secondary: [],
      frame_id: 1,
    },
    scenes: [],
    job_type: 'JOB_TYPE',
    request_time: now,
    status_code: Hyp3JobStatusCode.SUCCEEDED,
    thumbnail_images: [],
    user_id: 'user',
    credit_cost: 1,
  };

  return {
    ...baseProduct,
    metadata: {
      ...baseProduct.metadata,
      job: {
        ...baseJob,
        ...(baseProduct.metadata.job ?? {}),
        ...job,
      },
    },
  };
};

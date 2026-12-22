import {
  CMRProduct,
  CMRProductMetadata,
  FlightDirection,
} from './cmr-product.model';

export interface PairMapProduct {
  id: string;
  path: string;
  flight_direction: FlightDirection;
  polygon: string;
}

export type PairSelectionProduct = Pick<CMRProduct, 'id' | 'name'> & {
  metadata: Pick<
    CMRProductMetadata,
    | 'date'
    | 'stopDate'
    | 'temporal'
    | 'perpendicular'
    | 'polygon'
    | 'absoluteOrbit'
    | 'polarization'
  >;
};

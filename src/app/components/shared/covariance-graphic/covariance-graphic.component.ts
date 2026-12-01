import { Component, computed, input } from '@angular/core';
import { MatTooltipModule } from '@angular/material/tooltip';

@Component({
  selector: 'app-covariance-graphic',
  imports: [MatTooltipModule],
  templateUrl: './covariance-graphic.component.html',
  styleUrl: './covariance-graphic.component.scss',
})
export class CovarianceGraphicComponent {
  covariance = input.required<string>();
  xPolarization = computed(() =>
    this.covariance().slice(0, this.covariance().length / 2),
  );
  yPolarization = computed(() =>
    this.covariance().slice(this.covariance().length / 2),
  );

  xhvDisplay = computed(() =>
    ['HV', 'VH'].includes(this.xPolarization()) ? 'inline' : 'none',
  );
  xvvDisplay = computed(() =>
    this.xPolarization() === 'VV' ? 'inline' : 'none',
  );
  xhhDisplay = computed(() =>
    this.xPolarization() === 'HH' ? 'inline' : 'none',
  );
  xvReceiveDisplay = computed(() =>
    this.xPolarization()[1] === 'V' ? 'inline' : 'none',
  );
  xvTransmitDisplay = computed(() =>
    this.xPolarization()[0] === 'V' ? 'inline' : 'none',
  );
  xhReceiveDisplay = computed(() =>
    this.xPolarization()[1] === 'H' ? 'inline' : 'none',
  );
  xhTransmitDisplay = computed(() =>
    this.xPolarization()[0] === 'H' ? 'inline' : 'none',
  );

  yhvDisplay = computed(() =>
    ['HV', 'VH'].includes(this.yPolarization()) ? 'inline' : 'none',
  );
  yvvDisplay = computed(() =>
    this.yPolarization() === 'VV' ? 'inline' : 'none',
  );
  yhhDisplay = computed(() =>
    this.yPolarization() === 'HH' ? 'inline' : 'none',
  );
  yvReceiveDisplay = computed(() =>
    this.yPolarization()[1] === 'V' ? 'inline' : 'none',
  );
  yvTransmitDisplay = computed(() =>
    this.yPolarization()[0] === 'V' ? 'inline' : 'none',
  );
  yhReceiveDisplay = computed(() =>
    this.yPolarization()[1] === 'H' ? 'inline' : 'none',
  );
  yhTransmitDisplay = computed(() =>
    this.yPolarization()[0] === 'H' ? 'inline' : 'none',
  );
}

import { Component, computed, input } from '@angular/core';
import { MatTooltipModule } from '@angular/material/tooltip';

@Component({
  selector: 'app-polarization-graphic',
  imports: [MatTooltipModule],
  templateUrl: './polarization-graphic.component.html',
  styleUrl: './polarization-graphic.component.scss',
})
export class PolarizationGraphicComponent {
  polarization = input.required<string>();
  hvDisplay = computed(() =>
    ['HV', 'VH'].includes(this.polarization()) ? 'inline' : 'none',
  );
  vvDisplay = computed(() =>
    this.polarization() === 'VV' ? 'inline' : 'none',
  );
  hhDisplay = computed(() =>
    this.polarization() === 'HH' ? 'inline' : 'none',
  );
  vReceiveDisplay = computed(() =>
    this.polarization()[1] === 'V' ? 'inline' : 'none',
  );
  vTransmitDisplay = computed(() =>
    this.polarization()[0] === 'V' ? 'inline' : 'none',
  );
  hReceiveDisplay = computed(() =>
    this.polarization()[1] === 'H' ? 'inline' : 'none',
  );
  hTransmitDisplay = computed(() =>
    this.polarization()[0] === 'H' ? 'inline' : 'none',
  );
}

import { CdkAccordionModule } from '@angular/cdk/accordion';
import { KeyValuePipe, NgTemplateOutlet } from '@angular/common';
import {
  Component,
  inject,
  input,
  computed,
  EnvironmentInjector,
  createComponent,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { MatFormFieldModule } from '@angular/material/form-field';
import { MatInputModule } from '@angular/material/input';
import { TranslateModule } from '@ngx-translate/core';

import { DocsModalComponent } from '@components/shared/docs-modal/docs-modal.component';
import { ProductCustomizeMenuComponent } from '@components/shared/product-customize-menu/product-customize-menu.component';
import { GdalProductInfo, GdalService } from '@services/gdal/gdal.service';

import { SceneFileGdalDropdownDatasetComponent } from './scene-file-gdal-dropdown-dataset/scene-file-gdal-dropdown-dataset.component';

@Component({
  selector: 'app-scene-file-gdal-dropdown',
  imports: [
    MatFormFieldModule,
    FormsModule,
    MatInputModule,
    CdkAccordionModule,
    TranslateModule,
    SceneFileGdalDropdownDatasetComponent,
    DocsModalComponent,
    KeyValuePipe,
    NgTemplateOutlet,
  ],
  templateUrl: './scene-file-gdal-dropdown.component.html',
  styleUrl: './scene-file-gdal-dropdown.component.scss',
})
export class SceneFileGdalDropdownComponent {
  private gdalService = inject(GdalService);
  gdalProduct = input.required<GdalProductInfo>();
  gdalDatasets = computed(() =>
    this.gdalService.getProductDatasets(this.gdalProduct()),
  );
  private injector = inject(EnvironmentInjector);

  openGdalDialog() {
    const componentRef = createComponent(ProductCustomizeMenuComponent, {
      environmentInjector: this.injector,
    });

    componentRef.setInput('gdalProduct', this.gdalProduct());
    componentRef.instance.openGDAL();
  }
}

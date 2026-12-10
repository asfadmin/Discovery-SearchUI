import { Directive, input } from '@angular/core';
import { MatTree, MatTreeNodeDef } from '@angular/material/tree';

@Directive({
  selector: '[matTreeNodeDef]',
  providers: [
    { provide: MatTreeNodeDef, useExisting: TypeSafeMatTreeNodeDefDirective },
  ],
})
export class TypeSafeMatTreeNodeDefDirective<T> extends MatTreeNodeDef<
  NoInfer<T>
> {
  readonly matTreeNodeDefTree = input.required<MatTree<T>>();

  static ngTemplateContextGuard<T>(
    _dir: TypeSafeMatTreeNodeDefDirective<T>,
    _ctx: any,
  ): _ctx is { $implicit: T; index: number } {
    return true;
  }
}

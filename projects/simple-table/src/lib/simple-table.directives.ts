import { Directive, inject, input, TemplateRef } from '@angular/core';

/**
 * Своя ячейка в теле таблицы. Через неё в `<tbody>` вставляется что угодно:
 * поле ввода, `p-select`, `p-autoComplete`, `p-button`, ссылка, бейдж…
 *
 * ```html
 * <lib-simple-table [tableColumns]="columns" [tableData]="rows">
 *   <ng-template stCell="status" let-row let-value="value">
 *     <p-select [ngModel]="value" (ngModelChange)="row.status = $event" [options]="statuses" />
 *   </ng-template>
 * </lib-simple-table>
 * ```
 *
 * В шаблон приходят: `let-row` (вся строка), `let-col` (колонка), `let-value` (значение поля).
 */
@Directive({ selector: 'ng-template[stCell]' })
export class StCellDirective {
  readonly name = input.required<string>({ alias: 'stCell' });
  readonly tpl = inject(TemplateRef);
}

/**
 * Свой заголовок колонки:
 *   <ng-template stHeader="status" let-col>...</ng-template>
 */
@Directive({ selector: 'ng-template[stHeader]' })
export class StHeaderDirective {
  readonly name = input.required<string>({ alias: 'stHeader' });
  readonly tpl = inject(TemplateRef);
}

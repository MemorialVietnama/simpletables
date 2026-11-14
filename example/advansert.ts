import {
  AfterContentInit,
  Component,
  ContentChildren,
  EventEmitter,
  inject,
  Input,
  OnChanges,
  Output,
  QueryList,
  SimpleChanges,
  TemplateRef,
  ViewChild,
} from '@angular/core';
import { CommonModule } from '@angular/common';
import { FormArray, FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { ConfirmationService, PrimeTemplate, SortEvent } from 'primeng/api';
import { AutoCompleteModule } from 'primeng/autocomplete';
import { ButtonModule } from 'primeng/button';
import { ConfirmDialogModule } from 'primeng/confirmdialog';
import { DropdownModule } from 'primeng/dropdown';
import { InputNumberModule } from 'primeng/inputnumber';
import { InputTextModule } from 'primeng/inputtext';
import { PaginatorModule, PaginatorState } from 'primeng/paginator';
import { Table, TableLazyLoadEvent, TableModule } from 'primeng/table';
import { TooltipModule } from 'primeng/tooltip';
import { TableColumn, TableHeaderCell, TableSortState, TableLazyEvent, RowActionEvent, HeaderActionEvent, CellEvent, CellIcon, TableAction } from '../../interfaces/constructor-tables.imterface';
import { SizeType, SortOrder, TooltipPosition } from '../../types/general.type';
import { AutocompleteComponent } from '../autocomplete-component/autocomplete-component.component';

@Component({
  selector: 'app-constructor-table',
  standalone: true,
  imports: [
    CommonModule,
    FormsModule,
    ReactiveFormsModule,
    TableModule,
    ButtonModule,
    AutoCompleteModule,
    DropdownModule,
    InputTextModule,
    InputNumberModule,
    PaginatorModule,
    ConfirmDialogModule,
    TooltipModule,
    AutocompleteComponent,
  ],
  providers: [ConfirmationService],
  templateUrl: './constructor-tables.component.html',
  styleUrl: './constructor-tables.component.scss',
})
export class ConstructorTable<T extends Record<string, any> = any>
  implements OnChanges, AfterContentInit
{
  @ViewChild('dt') tableRef!: Table;
  @ContentChildren(PrimeTemplate) contentTemplates!: QueryList<PrimeTemplate>;

  //  Данные
  @Input() tableData: T[] = [];
  @Input({ required: true }) tableColumns: TableColumn<T>[] = [];
  @Input() dataKey?: string;
  @Input() headerGroups: TableHeaderCell[][] = [];
  @Input() rowsForm: FormArray<FormGroup> | null = null;
  @Input() suggestions: Record<string, any[]> = {};

  //  Общие настройки
  @Input() isTableLoading = false;
  @Input() styleClass = '';
  @Input() tableStyleClass = '';
  @Input() size?: SizeType;
  @Input() scrollable = false;
  @Input() scrollHeight?: string;
  @Input() emptyMessage = '';
  @Input() rowClass?: (row: T, index: number) => string;
  @Input() sortLocale = 'ru';
  @Input() lazy = false;

  //  Фильтры
  @Input() filters: Record<string, any> = {};
  @Output() filtersChange = new EventEmitter<Record<string, any>>();

  //  Выбор строк
  @Input() selectionMode: 'single' | 'multiple' | null = null;
  @Input() selection: any = null;
  @Output() selectionChange = new EventEmitter<any>();

  //  Раскрытие строк
  @Input() expandable = false;
  @Input() expandChildrenField = 'children';
  @Input() expandColumns: TableColumn[] = [];
  @Input() expandedRowKeys: Record<string, boolean> = {};
  @Input() expandIcon = 'pi pi-chevron-right';
  @Input() collapseIcon = 'pi pi-chevron-down';
  @Input() canExpand?: (row: T) => boolean;

  //  Пагинатор
  @Input() paginator = false;
  @Input() first = 0;
  @Input() rows = 10;
  @Input() totalRecords: number | null = null;
  @Input() rowsPerPageOptions: number[] = [10, 20, 30, 40, 50];
  @Input() pageReportTemplate = 'Элементы: {first} - {last} из {totalRecords}';
  @Input() showPageLinks = false;
  @Input() showFirstLastIcon = false;
  @Input() showCurrentPageReport = true;
  @Input() showTotalRows = false;
  @Input() totalRowsLabel = 'Строк:';
  @Input() paginatorClass = '';
  @Input() totalRowsClass = '';
  @Output() firstChange = new EventEmitter<number>();
  @Output() rowsChange = new EventEmitter<number>();

  //  Текст / тултип / confirm
  @Input() ellipsisLength = 0;
  @Input() tooltipBubblePosition: TooltipPosition = 'top';
  @Input() confirmKey = 'constructor-table';
  @Input() confirmHeader = 'Предупреждение';

  //  События
  @Output() sortTable = new EventEmitter<TableSortState>();
  @Output() filterTable = new EventEmitter<Record<string, any>>();
  @Output() pageTable = new EventEmitter<PaginatorState>();
  @Output() lazyLoadTable = new EventEmitter<TableLazyEvent>();
  @Output() rowAction = new EventEmitter<RowActionEvent<T>>();
  @Output() headerAction = new EventEmitter<HeaderActionEvent<T>>();
  @Output() cellClick = new EventEmitter<CellEvent<T>>();
  @Output() cellEdit = new EventEmitter<CellEvent<T>>();
  @Output() cellComplete = new EventEmitter<CellEvent<T>>();
  @Output() cellSelect = new EventEmitter<CellEvent<T>>();
  @Output() cellClear = new EventEmitter<CellEvent<T>>();
  @Output() rowExpand = new EventEmitter<T>();
  @Output() rowCollapse = new EventEmitter<T>();

  //  Внутреннее состояние
  viewData: T[] = [];
  visibleColumns: TableColumn<T>[] = [];
  hasFilterRow = false;
  leadingColumnsCount = 0;
  totalColumnsCount = 0;
  currentSort: TableSortState = { field: null, order: null };

  private filteredDataCount = 0;
  private templateMap = new Map<string, TemplateRef<any>>();
  private emptyFormGroup = new FormGroup({});
  private confirmationService = inject(ConfirmationService);

  ngOnChanges(changes: SimpleChanges): void {
    if (changes['tableColumns'] || changes['selectionMode'] || changes['expandable']) {
      this.updateColumnLayout();
    }
    this.rebuildViewData();
  }

  ngAfterContentInit(): void {
    this.collectTemplates();
    this.contentTemplates.changes.subscribe(() => this.collectTemplates());
  }

  private updateColumnLayout(): void {
    this.visibleColumns = (this.tableColumns ?? []).filter((col) => !col.hidden);
    this.hasFilterRow = this.visibleColumns.some((col) => !!col.filter);
    this.leadingColumnsCount = (this.expandable ? 1 : 0) + (this.selectionMode ? 1 : 0);
    this.totalColumnsCount = this.leadingColumnsCount + this.visibleColumns.length;
  }

  private collectTemplates(): void {
    this.templateMap.clear();
    this.contentTemplates.forEach((tpl) => {
      this.templateMap.set(tpl.getType(), tpl.template);
    });
  }

  // Шаблоны: cell
  getTemplate(name: string): TemplateRef<any> | null {
    return this.templateMap.get(name) ?? null;
  }

  //  Данные: filter - sort - page
  private rebuildViewData(): void {
    let data = [...(this.tableData ?? [])];

    if (!this.lazy) {
      data = this.applyClientFilters(data);
      data = this.applyClientSort(data);
    }

    this.filteredDataCount = data.length;
    this.viewData =
      !this.lazy && this.paginator
        ? data.slice(this.first, this.first + this.rows)
        : data;
  }

  get tableClass(): string {
    const sizeClass =
      this.size === 'small' ? 'p-datatable-sm' :
      this.size === 'large' ? 'p-datatable-lg' : '';
    return [this.styleClass, sizeClass].filter(Boolean).join(' ');
  }

  get totalRecordsCount(): number {
    return this.lazy
      ? (this.totalRecords ?? this.tableData?.length ?? 0)
      : this.filteredDataCount;
  }

  private applyClientFilters(data: T[]): T[] {
    const activeFilters = this.visibleColumns.filter((col) => {
      const value = this.filters?.[col.field];
      return col.filter && value !== null && value !== undefined && value !== '';
    });

    if (!activeFilters.length) return data;

    return data.filter((row) =>
      activeFilters.every((col) => {
        const filterValue = this.filters[col.field];
        const cellValue = this.getValueByPath(row, col.field);

        if (col.filter!.type === 'select') {
          return cellValue === filterValue;
        }
        return String(cellValue ?? '')
          .toLowerCase()
          .includes(String(filterValue).toLowerCase());
      })
    );
  }

  private applyClientSort(data: T[]): T[] {
    const { field, order } = this.currentSort;
    if (!field || !order) return data;

    return [...data].sort((a, b) => {
      const v1 = this.getValueByPath(a, field);
      const v2 = this.getValueByPath(b, field);

      let compareResult = 0;
      if (v1 == null && v2 != null) compareResult = -1;
      else if (v1 != null && v2 == null) compareResult = 1;
      else if (v1 == null && v2 == null) compareResult = 0;
      else if (typeof v1 === 'string' && typeof v2 === 'string') {
        compareResult = v1.localeCompare(v2, this.sortLocale, { numeric: true });
      } else {
        compareResult = v1 < v2 ? -1 : v1 > v2 ? 1 : 0;
      }

      return order * compareResult;
    });
  }

  //  Сортировка

  onSortFunction(event: SortEvent): void {
    this.handleSort(
      (event.field as string) ?? null,
      (event.order as SortOrder) ?? null
    );
  }

  onLazyLoad(event: TableLazyLoadEvent): void {
    const field = (event.sortField as string) ?? null;
    this.handleSort(field, field ? ((event.sortOrder as SortOrder) ?? 1) : null);
  }

  private handleSort(field: string | null, order: SortOrder | null): void {
    if (field && order === 1 &&
      this.currentSort.field === field &&
      this.currentSort.order === -1
    ) {
      this.tableRef.reset();
      if (!this.lazy) {
        this.commitSort(null, null);
      }
      return;
    }

    this.commitSort(field, field ? order : null);
  }

  private commitSort(field: string | null, order: SortOrder | null): void {
    this.currentSort = { field, order };
    this.setFirst(0);
    this.rebuildViewData();
    this.sortTable.emit({ ...this.currentSort });
    if (this.lazy) this.emitLazyLoad();
  }

  //  Фильтры
  onFilter(field: string, value: any): void {
    this.filters = { ...this.filters, [field]: value };
    this.filtersChange.emit(this.filters);
    this.filterTable.emit(this.filters);
    this.setFirst(0);
    this.rebuildViewData();
    if (this.lazy) this.emitLazyLoad();
  }

  getInputValue(event: Event): string {
    return (event.target as HTMLInputElement).value;
  }

  //  Пагинатор
  onPageChange(page: PaginatorState): void {
    this.setFirst(page.first ?? 0);

    if (page.rows && page.rows !== this.rows) {
      this.rows = page.rows;
      this.rowsChange.emit(this.rows);
    }

    this.rebuildViewData();
    this.pageTable.emit(page);
    if (this.lazy) this.emitLazyLoad();
  }

  private setFirst(first: number): void {
    if (this.first !== first) {
      this.first = first;
      this.firstChange.emit(first);
    }
  }

  private emitLazyLoad(): void {
    this.lazyLoadTable.emit({
      first: this.first,
      rows: this.rows,
      sortField: this.currentSort.field,
      sortOrder: this.currentSort.order,
      filters: { ...this.filters },
    });
  }

  //  Выбор / раскрытие
  onSelectionChange(value: any): void {
    this.selection = value;
    this.selectionChange.emit(value);
  }

  isRowExpandable(row: T): boolean {
    if (this.canExpand) return this.canExpand(row);
    const children = row?.[this.expandChildrenField];
    return Array.isArray(children) && children.length > 0;
  }

  getChildren(row: T): any[] {
    return row?.[this.expandChildrenField] ?? [];
  }

  //  FormArray
  getRowFormGroup(rowIndex: number): FormGroup {
    return (this.rowsForm?.at(rowIndex) as FormGroup) ?? this.emptyFormGroup;
  }

  hasFormControl(rowIndex: number, field: string): boolean {
    return !!this.rowsForm?.at(rowIndex)?.get(field);
  }

  //  Значения ячеек
  getValueByPath(row: any, path: string): any {
    return path.split('.').reduce((acc, key) => (acc == null ? acc : acc[key]), row);
  }

  getCellValue(row: T, col: TableColumn<any>, rowIndex?: number): any {
    if (rowIndex !== undefined && rowIndex >= 0) {
      const control = this.rowsForm?.at(rowIndex)?.get(col.field);
      if (control) return control.value;
    }
    return this.getValueByPath(row, col.field);
  }

  getDisplayText(row: T, col: TableColumn<any>, rowIndex?: number): string {
    const value = this.getCellValue(row, col, rowIndex);
    const formatted = col.format ? col.format(value, row) : value;
    return formatted == null ? '' : String(formatted);
  }

  getShortText(text: string): string {
    if (this.ellipsisLength <= 0 || text.length <= this.ellipsisLength) {
      return text;
    }
    return text.slice(0, this.ellipsisLength) + '…';
  }

  isTextShortened(text: string): boolean {
    return this.ellipsisLength > 0 && text.length > this.ellipsisLength;
  }

  getCellCssClass(row: T, col: TableColumn<T>): string {
    return typeof col.cellClass === 'function'
      ? col.cellClass(row, col)
      : (col.cellClass ?? '');
  }

  getRowCssClass(row: T, rowIndex: number): string {
    return this.rowClass ? this.rowClass(row, rowIndex) : '';
  }

  getCellIcons(col: TableColumn<any>, row: any): CellIcon[] {
    return col.icons ? (col.icons(row) ?? []) : [];
  }

  getSuggestions(col: TableColumn<any>): any[] {
    return this.suggestions?.[col.field] ?? [];
  }

  //  Кнопки
  isActionVisible(action: TableAction<any>, row: any, rowIndex: number): boolean {
    return action.visible ? action.visible(row, rowIndex) : true;
  }

  isActionDisabled(action: TableAction<any>, row: any, rowIndex: number): boolean {
    return action.disabled ? action.disabled(row, rowIndex) : false;
  }

  onRowActionClick(
    action: TableAction<any>,
    col: TableColumn<any>,
    row: any,
    index: number,
    event: Event,
    parent?: any
  ): void {
    this.runWithConfirm(action, row, event, () => {
      this.rowAction.emit({
        action: action.key,
        row,
        index,
        column: col,
        parent,
        event,
      });
    });
  }

  onHeaderActionClick(
    action: TableAction<any>,
    col: TableColumn<any>,
    event: Event
  ): void {
    event.stopPropagation();
    this.runWithConfirm(action, undefined, event, () => {
      this.headerAction.emit({ action: action.key, column: col, event });
    });
  }

  private runWithConfirm(
    action: TableAction<any>,
    row: any,
    event: Event,
    callback: () => void
  ): void {
    if (!action.confirm) {
      callback();
      return;
    }

    const message =
      typeof action.confirm.message === 'function'
        ? action.confirm.message(row)
        : action.confirm.message;

    this.confirmationService.close();
    this.confirmationService.confirm({
      key: this.confirmKey,
      target: event.target as EventTarget,
      header: action.confirm.header ?? this.confirmHeader,
      message,
      accept: callback,
    });
  }

  //  Ячейки
  onCellClick(col: TableColumn<T>, row: T, index: number): void {
    this.cellClick.emit({ field: col.field, row, index });
  }

  onCellChange(col: TableColumn<T>, row: T, index: number, value: any): void {
    this.cellEdit.emit({ field: col.field, row, index, value });
  }

  onCellComplete(col: TableColumn<T>, row: T, index: number, event: any): void {
    this.cellComplete.emit({
      field: col.field,
      row,
      index,
      query: event?.query,
      event,
    });
  }

  onCellSelect(col: TableColumn<T>, row: T, index: number, event: any): void {
    this.cellSelect.emit({
      field: col.field,
      row,
      index,
      value: event?.value ?? event,
      event,
    });
  }

  onCellClear(col: TableColumn<T>, row: T, index: number): void {
    this.cellClear.emit({ field: col.field, row, index });
  }

  onAutoCompleteFocus( col: TableColumn<T>, row: T, ri: number, ac: any): void {
    this.onCellComplete(col, row, ri, { query: '' });
    queueMicrotask(() => {
      ac?.show?.();
    });
  }

  reset(): void {
    this.tableRef?.reset();
  }
}

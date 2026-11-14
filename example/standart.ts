import {Component, EventEmitter, inject, Input, Output, ViewChild} from '@angular/core';
import {Button} from "primeng/button";
import {MenuItem, PrimeTemplate, SortEvent} from "primeng/api";
import {Table, TableModule, TableRowSelectEvent} from "primeng/table";
import {ToastModule} from "primeng/toast";
import {InputTextModule} from "primeng/inputtext";
import {FormGroup, FormsModule, ReactiveFormsModule} from "@angular/forms";
import {BreadcrumbModule} from "primeng/breadcrumb";
import {DatePicker} from "primeng/datepicker";
import {Select} from "primeng/select";
import {RouterLink} from "@angular/router";
import {InfiniteScrollDirective} from "ngx-infinite-scroll";
import {CommonButton, TableHeader} from "../../interfaces/tables-interface";
import {formatIsoDate} from "../../functional/utils-table";
import {IconField} from "primeng/iconfield";
import {InputIcon} from "primeng/inputicon";
import {TooltipModule} from 'primeng/tooltip';
import {CheckboxChangeEvent, CheckboxModule} from "primeng/checkbox";
import {TableType} from '../../enums/dialogs.enum';
import {OnClickService} from "../../functional/onClick";
import {UtilsService} from "../../services/utils.service";

@Component({
  selector: 'app-simple-scroll-table',
  standalone: true,
  imports: [
    Button,
    InfiniteScrollDirective,
    PrimeTemplate,
    TableModule,
    ToastModule,
    DatePicker,
    Select,
    InputTextModule,
    ReactiveFormsModule,
    BreadcrumbModule,
    RouterLink,
    IconField,
    InputIcon,
    CheckboxModule,
    FormsModule,
    TooltipModule
  ],
  templateUrl: './simple-scroll-table.component.html',
})

export class SimpleScrollTableComponent<T> {
  @ViewChild('dt') table?: Table;
  @Input() tableData: T[];
  @Input() tableColumns: TableHeader[];
  @Input() tableButtons?: CommonButton[];
  @Input() showRefreshButton = true;
  @Input() disable = false;
  @Input() showLabel: string;
  @Input() tableRoutes?: MenuItem[];
  @Input() selectRow?: 'single' | 'multiple' | null;
  @Input() dataKey = 'id';
  @Output() scrollTable = new EventEmitter();
  @Output() sortTable = new EventEmitter();
  @Output() refreshTable = new EventEmitter();
  @Input() isTableLoading: boolean;
  @Input() tableFormGroup: FormGroup;
  @Input() scrollHeight: string | number = 800;
  @Input() tableTitle?: string | null = null;
  @Input() tableType?: TableType;
  @Output() selectRowChange = new EventEmitter();
  public eventService = inject(OnClickService);
  private utilsService = inject(UtilsService);

  selectedRow: T[] = [];
  checkedRow: T[] = [];
  isAllSelected = false;

  onTableScroll() {
    this.scrollTable.emit();
  }

  onTableSort(event: SortEvent) {
    const sortEvent = {...event, table: this.table}
    this.sortTable.emit(sortEvent);
    this.isAllSelected = false;
    this.selectedRow = [];
    this.checkedRow=[];
  }

  onRefresh(table: Table) {
    this.refreshTable.emit(table);
    this.selectedRow = [];
    this.checkedRow = [];
    this.isAllSelected = false;
  }

  onRowSelect(row: TableRowSelectEvent) {
    this.selectedRow = [row.data];
    this.selectRowChange.emit(this.selectedRow);
  }

  onRowUnselect() {
    this.selectedRow = [];
  }

  onSelectCheck(event: CheckboxChangeEvent, row: T) {
    if (this.selectedRow.length > 0) {
      this.selectedRow = [];
      this.selectRowChange.emit(this.selectedRow);
    }
    if (event.checked) {
      this.checkedRow.push(row);
      this.selectRowChange.emit(this.checkedRow);
    } else {
      const index = this.checkedRow.findIndex(item => item === row);
      if (index !== -1) this.checkedRow.splice(index, 1);
      this.selectRowChange.emit(this.checkedRow);
    }
  }

  onSelectAllChange(event: CheckboxChangeEvent): void {
    const isChecked = event.checked;
    if (this.selectedRow.length > 0) {
      this.selectedRow = [];
    }

    if (isChecked) {
      this.checkedRow = [...this.tableData];
    } else {
      this.checkedRow = [];
    }
    this.selectRowChange.emit(this.checkedRow);
  }

  isRowSelected(row: T) {
    return this.checkedRow.includes(row);
  }

  formatNumFunc(num: string | number) {
    return this.utilsService.formatNumFunc(num);
  }

  protected readonly formatIsoDate = formatIsoDate;
}

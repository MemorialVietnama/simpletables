import { Component, inject, OnInit } from "@angular/core";
import { MessageService } from "primeng/api";
import { Table, TableRowSelectEvent } from "primeng/table";
import { ToastModule } from "primeng/toast";
import { DialogModule } from "primeng/dialog";
import { ButtonModule } from "primeng/button";
import { debounceTime, distinctUntilChanged } from "rxjs";
import { CommonButton, TableHeader } from "../../../shared/interfaces/tables-interface";
import { SimpleScrollTableComponent } from "../../../shared/tables/simple-scroll-table/simple-scroll-table.component";
import { AgreementService } from "src/app/shared/services/agreement.service";
import {
  ContractItem,
  ContractParams,
  SortTableEvent,
  TablePaginationContext,
} from "src/app/shared/interfaces/client-panel.interface";
import { OnClickService } from "src/app/shared/functional/onClick";
import { createAgreementFormGroup } from "src/app/shared/functional/form";
import { applyFiltersFunction } from "src/app/shared/functional/apply-filter";
import { onSortTableFunction } from "src/app/shared/functional/onSort";
import {
  loadNextPageFunction,
  onRefreshTableFunction,
  resetPaginationAndReloadFunction,
} from "src/app/shared/functional/utils-table";
import { ButtonsListService } from "src/app/shared/services/button-list.service";
import { SimpleDialog } from "src/app/dialogs/simple-dialog/simple-dialog";
import { TableTitle, TableType } from "src/app/shared/enums/dialogs.enum";
import { CurrenciesService } from "src/app/shared/services/curency.service";
import { HttpErrorResponse } from "@angular/common/http";
import { ModalService } from "../../../shared/services/modal.service";
import {ErrorMessage} from "../../../shared/enums/utils.enum";

@Component({
  selector: "app-agreement",
  standalone: true,
  imports: [ToastModule, SimpleScrollTableComponent, DialogModule, ButtonModule, SimpleDialog],
  providers: [MessageService],
  templateUrl: "./agreement.component.html",
})
export class AgreementComponent
  implements OnInit, TablePaginationContext<ContractItem, ContractParams> {
  private readonly agreementService = inject(AgreementService);
  private readonly navigationService = inject(OnClickService);
  private readonly buttonService = inject(ButtonsListService);
  private readonly currencyService = inject(CurrenciesService);
  private messageService = inject(MessageService);
  private modalService = inject(ModalService);
  tableData: ContractItem[] = [];
  tableColumns: TableHeader[] = [];
  tableButtons: CommonButton[] = [];
  agreementId: string | null = null;
  isTableLoading = false;
  tableHasMore = true;
  currentPage = 0;
  tablePageSize = 100;
  paramsRequest: ContractParams = {
    page: this.currentPage,
    pageSize: this.tablePageSize,
    filter: {},
    sort: {},
  };
  tableType = TableType.AGREEMENT;
  tableFormGroup = createAgreementFormGroup();

  ngOnInit(): void {
    this.tableColumns = this.agreementService.getAgreementColumns();
    this.tableButtons = this.buttonService.getAgreementAdditionButtons(
      TableTitle.AGREEMENT,
      this.tableType,
      this.tableColumns,
    );
    this.modalService.setExportParams(this.paramsRequest);
    this.currencyService.loadCurrenciesToColumn(this.tableColumns, "currencyLimit").subscribe({
      error: (err) => {
        this.messageService.add({
          severity: "error",
          summary: "Ошибка загрузки валют",
          detail: err.error?.details ?? err.error?.message ?? ErrorMessage.ETERNAL
        });
      },
    });
    this.loadNextPage();
    this.tableFormGroup.valueChanges
      .pipe(
        debounceTime(500),
        distinctUntilChanged((a, b) => JSON.stringify(a) === JSON.stringify(b)),
      )
      .subscribe({
        next: () => {
          this.applyFilters();
        },
        error: (error) => {
          this.onLoadError(error);
        },
      });
  }

  fetchData = (params: ContractParams) => this.agreementService.getContracts(params);
  resetFormValues = (): void => {
    this.tableFormGroup.reset();
  };

  onLoadError = (err: HttpErrorResponse): void => {
    this.messageService.add({
      severity: "error",
      summary: "Ошибка загрузки",
      detail: err.error?.details ?? err.error?.message ?? ErrorMessage.ETERNAL
    });
  };

  applyFilters(): void {
    applyFiltersFunction(this);
    this.modalService.setExportParams(this.paramsRequest);
  }

  onSortTable(event: SortTableEvent<ContractItem[]>): void {
    onSortTableFunction(this, event);
    this.modalService.setExportParams(this.paramsRequest);
  }

  onRowSelect(row: TableRowSelectEvent<ContractItem>) {
    if (Array.isArray(row) && row?.length > 0) {
      this.agreementId = row[row.length - 1].contractId;
      this.navigationService.setSelectedRowContract(row[row.length - 1]);
    } else {
      this.agreementId = null;
      this.navigationService.setSelectedRowContract(null);
    }
  }

  loadNextPage(): void {
    loadNextPageFunction(this);
  }

  resetPaginationAndReload(): void {
    resetPaginationAndReloadFunction(this);
  }

  onRefreshTable(table: Table): void {
    onRefreshTableFunction(this, table);
  }
}

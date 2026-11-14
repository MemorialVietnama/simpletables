import { signal } from '@angular/core';
import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular';
import { SimpleTable, StCellDirective, StHeaderDirective } from '../src/public-api';
import { BUTTONS, COLUMNS, Contract, makeRows, ONE_COLUMN, TOOLTIP_COLUMNS } from './mock-data';

const meta: Meta = {
  title: 'SimpleTable/Modules',
  component: SimpleTable,
  decorators: [moduleMetadata({ imports: [SimpleTable, StCellDirective, StHeaderDirective] })],
  args: { tableData: makeRows(20), tableColumns: COLUMNS, tableConfig: { height: 500 } },
};
export default meta;
type Story = StoryObj;

/** Сортировка: asc → desc → сброс */
export const Sorting: Story = { args: { tableColumns: [ONE_COLUMN.sort], tableConfig: { height: 360 } } };

/** Фильтры: text / select / date. Локальная фильтрация */
export const Filters: Story = { args: { tableColumns: [ONE_COLUMN.filter], tableConfig: { height: 360 } } };

/** Чекбоксы + «выбрать все» */
export const Checkbox: Story = {
  args: { tableColumns: [ONE_COLUMN.plain], tableButtons: BUTTONS, tableConfig: { height: 360, modules: { checkbox: true } } },
};

/** «Выбрать все» в строке фильтров (filters.checkAllPosition = 'filters') */
export const CheckAllInFilters: Story = {
  args: {
    tableColumns: [ONE_COLUMN.filter],
    tableButtons: BUTTONS,
    tableConfig: { height: 360, modules: { checkbox: true }, filters: { checkAllPosition: 'filters' } },
  },
};

/** Выбор одной строки кликом */
export const SingleSelect: Story = { args: { tableColumns: [ONE_COLUMN.plain], tableButtons: BUTTONS, tableConfig: { height: 360 } } };

/** Кнопки слева/справа с правилами доступности + слот [stToolbar] + breadcrumb */
export const Toolbar: Story = {
  args: {
    tableColumns: [ONE_COLUMN.plain],
    tableButtons: BUTTONS,
    breadcrumb: [{ label: 'Договоры' }, { label: 'Список' }],
    tableConfig: { height: 360 },
  },
  render: (args) => ({
    props: args,
    template: `
      <lib-simple-table [tableData]="tableData" [tableColumns]="tableColumns" [tableButtons]="tableButtons"
                        [tableConfig]="tableConfig" [breadcrumb]="breadcrumb">
        <span stToolbar data-testid="custom-toolbar">Свой блок в тулбаре</span>
      </lib-simple-table>`,
  }),
};

/** Обрезка длинного текста: bubble — полный текст в подсказке при наведении */
export const Tooltips: Story = { args: { tableColumns: [TOOLTIP_COLUMNS[2]], tableConfig: { height: 360, truncateAt: 30 } } };

/** Обрезка длинного текста: dialog — кнопка открывает окно с полным текстом */
export const TooltipDialog: Story = { args: { tableColumns: [TOOLTIP_COLUMNS[3]], tableConfig: { height: 360, truncateAt: 30 } } };

/** Бесконечная прокрутка: событие (scrollTable), данные догружает хост */
export const InfiniteScroll: Story = {
  render: () => {
    const rows = signal(makeRows(30));
    return {
      props: {
        rows,
        columns: [ONE_COLUMN.plain],
        config: { height: 360, modules: { infiniteScroll: true } },
        more: () => rows.update((r) => [...r, ...makeRows(30, r.length)]),
      },
      template: `
        <lib-simple-table [tableData]="rows()" [tableColumns]="columns" [tableConfig]="config"
                          [hasMore]="rows().length < 120" (scrollTable)="more()" />`,
    };
  },
};

/** Свои ячейки и заголовки через ng-template */
export const CustomCell: Story = {
  args: { tableColumns: [{ field: 'status', header: 'Статус' }], tableConfig: { height: 360 } },
  render: (args) => ({
    props: args,
    template: `
      <lib-simple-table [tableData]="tableData" [tableColumns]="tableColumns" [tableConfig]="tableConfig">
        <ng-template stHeader="status" let-col>
          <b data-testid="custom-header">★ {{ col.header }}</b>
        </ng-template>
        <ng-template stCell="status" let-row>
          <span data-testid="custom-status"
                class="rounded-full px-2 py-0.5 text-xs font-semibold"
                [class]="row.status === 'ACTIVE' ? 'bg-green-100 text-green-800' : 'bg-gray-200 text-gray-700'">
            {{ row.status }}
          </span>
        </ng-template>
      </lib-simple-table>`,
  }),
};

// ---- Новые stories для многоуровневой шапки, иконок, кнопок, фильтров и сворачивания ----

/** Многоуровневая шапка: группы с иконками, кнопками, вложенными группами и colspan */
export const GroupedHeader: Story = {
  render: () => ({
    props: {
      data: makeRows(12),
      columns: COLUMNS,
      groups: [
        {
          key: 'docs',
          header: 'Данные договора',
          icon: 'pi pi-file-edit',
          columns: ['name', 'amount'],
          groups: [
            {
              key: 'period',
              header: 'Сроки',
              icon: 'pi pi-calendar',
              columns: ['date'],
              buttons: [
                {
                  key: 'sort-date',
                  icon: 'pi pi-sort-amount-up',
                  label: 'По дате',
                  command: () => alert('Сортировка по дате'),
                },
              ],
            },
          ],
          buttons: [
            { key: 'grp-expand', icon: 'pi pi-plus-circle', label: 'Развернуть', command: () => alert('Развернуть группу') },
          ],
        },
        {
          key: 'status',
          header: 'Статус',
          icon: 'pi pi-check-circle',
          align: 'center',
          columns: ['status', 'signed'],
        },
      ] as any[],
      config: { height: 500 },
    },
    template: `
      <lib-simple-table [tableData]="data" [tableColumns]="columns" [headerGroups]="groups" [tableConfig]="config" />`,
  }),
};

/** Авто-группировка через column.groupHeader (без явного headerGroups) */
export const AutoGroupedHeader: Story = {
  render: () => ({
    props: {
      data: makeRows(12),
      columns: [
        { field: 'name', header: 'Номер', sortable: true },
        { field: 'amount', header: 'Сумма', type: 'number', align: 'right', sortable: true, groupHeader: 'Финансы' },
        { field: 'date', header: 'Дата', type: 'date', sortable: true, groupHeader: 'Финансы' },
        { field: 'status', header: 'Статус', sortable: true, groupHeader: 'Состояние' },
        { field: 'signed', header: 'Подписан', type: 'boolean', align: 'center', groupHeader: 'Состояние' },
      ] as any[],
      config: { height: 500 },
    },
    template: `
      <lib-simple-table [tableData]="data" [tableColumns]="columns" [tableConfig]="config" />`,
  }),
};

/** Кнопки активности на заголовках колонок и групп */
export const HeaderButtons: Story = {
  render: () => ({
    props: {
      data: makeRows(10),
      columns: [
        {
          field: 'name',
          header: 'Номер',
          sortable: true,
          headerButtons: [
            { key: 'col-filter', icon: 'pi pi-filter', label: 'Фильтр', command: () => alert('Фильтр по номеру') },
          ],
        },
        { field: 'amount', header: 'Сумма', type: 'number', align: 'right', sortable: true },
        { field: 'status', header: 'Статус', sortable: true },
        { field: 'date', header: 'Дата', type: 'date', sortable: true },
      ] as any[],
      groups: [
        {
          header: 'Финансы',
          icon: 'pi pi-money-bill',
          columns: ['amount', 'date'],
          buttons: [
            { key: 'grp-sum', icon: 'pi pi-calculator', label: 'Итого', command: () => alert('Подсчёт суммы') },
          ],
        },
      ] as any[],
      config: { height: 500 },
    },
    template: `
      <lib-simple-table [tableData]="data" [tableColumns]="columns" [headerGroups]="groups" [tableConfig]="config" />`,
  }),
};

/** Все типы фильтров: text, autocomplete, select, date, number, currency */
export const AllFilters: Story = {
  render: () => ({
    props: {
      data: makeRows(20),
      columns: [
        { field: 'name', header: 'Номер', filter: 'text', filterPlaceholder: 'Поиск…' },
        {
          field: 'status',
          header: 'Статус',
          filter: 'autocomplete',
          options: [
            { label: 'Активен', value: 'ACTIVE' },
            { label: 'Закрыт', value: 'CLOSED' },
            { label: 'На проверке', value: 'PENDING' },
          ],
        },
        { field: 'amount', header: 'Сумма', type: 'number', align: 'right', filter: 'number' },
        { field: 'date', header: 'Дата', type: 'date', filter: 'date' },
        { field: 'signed', header: 'Подписан', type: 'boolean', trueValue: 'YES', filter: 'select', options: [{ label: 'Да', value: 'YES' }, { label: 'Нет', value: 'NO' }] },
      ] as any[],
      config: { height: 500 },
    },
    template: `
      <lib-simple-table [tableData]="data" [tableColumns]="columns" [tableConfig]="config" />`,
  }),
};

/** Денежный фильтр и переключатель сворачивания строк фильтров */
export const CurrencyFilter: Story = {
  render: () => ({
    props: {
      data: makeRows(20),
      columns: [
        { field: 'name', header: 'Номер', filter: 'text' },
        { field: 'amount', header: 'Сумма (RUB)', type: 'currency', currency: 'RUB', align: 'right', filter: 'currency' },
        { field: 'date', header: 'Дата (EUR)', type: 'date', filter: 'date' },
      ] as any[],
      config: {
        height: 500,
        filters: { togglePosition: 'toolbar', collapsed: false, numberShowButtons: true, currencyFractionDigits: 2, dateRange: true },
      },
    },
    template: `
      <lib-simple-table [tableData]="data" [tableColumns]="columns" [tableConfig]="config" />`,
  }),
};

/** Свёрнутая строка фильтров с кнопкой разворачивания в тулбаре */
export const CollapsibleFilters: Story = {
  render: () => ({
    props: {
      data: makeRows(20),
      columns: [
        { field: 'name', header: 'Номер', filter: 'text' },
        { field: 'amount', header: 'Сумма', type: 'number', align: 'right', sortable: true },
        { field: 'date', header: 'Дата', type: 'date', filter: 'date' },
      ] as any[],
      config: {
        height: 500,
        filters: { togglePosition: 'toolbar', collapsed: true },
      },
    },
    template: `
      <lib-simple-table [tableData]="data" [tableColumns]="columns" [tableConfig]="config" />`,
  }),
};

/** Иконки в заголовках: колонка и группа, позиция left/right */
export const HeaderIcons: Story = {
  render: () => ({
    props: {
      data: makeRows(15),
      columns: [
        { field: 'name', header: 'Номер', headerIcon: 'pi pi-hashtag', headerIconPosition: 'left' },
        { field: 'amount', header: 'Сумма', type: 'number', align: 'right', headerIcon: 'pi pi-money-bill', headerIconPosition: 'left' },
        { field: 'date', header: 'Дата', type: 'date', headerIcon: 'pi pi-calendar', headerIconPosition: 'right' },
        { field: 'status', header: 'Статус', headerIcon: 'pi pi-check-circle', headerIconPosition: 'left' },
      ] as any[],
      groups: [
        {
          header: 'Информация',
          icon: 'pi pi-info-circle',
          iconPosition: 'right',
          columns: ['name', 'status'],
        },
        {
          header: 'Финансы',
          icon: 'pi pi-dollar',
          iconPosition: 'left',
          columns: ['amount', 'date'],
        },
      ] as any[],
      config: { height: 500 },
    },
    template: `
      <lib-simple-table [tableData]="data" [tableColumns]="columns" [headerGroups]="groups" [tableConfig]="config" />`,
  }),
};

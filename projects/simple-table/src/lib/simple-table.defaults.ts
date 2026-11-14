import { InjectionToken } from '@angular/core';
import { DeepPartial, FiltersConfig, HeaderConfig, SimpleTableConfig, TableSlot } from './simple-table.types';

/** Классы по умолчанию. Любой слот можно заменить через `config.classes`. */
export const DEFAULT_CLASSES: Record<TableSlot, string> = {
  root: 'st-root flex flex-col gap-2',
  toolbar: 'st-toolbar',
  toolbarEnd: 'st-toolbar-end',
  th: 'st-th',
  thCheckbox: 'st-th st-th-checkbox',
  thGroup: 'st-th-group',
  thContent: 'st-th-content',
  thIcon: 'st-th-icon',
  thButtons: 'st-th-buttons',
  filterCell: 'st-th st-filterCell',
  filtersToggle: 'st-filters-toggle',
  row: 'st-row',
  rowActive: 'st-row-active',
  rowChecked: 'st-row-checked',
  td: 'st-td',
  tdCheckbox: 'st-td st-td-checkbox',
  truncated: 'st-truncated',
  emptyMessage: 'st-empty-message',
};

const DEFAULT_HEADER: HeaderConfig = {
  align: 'inherit',
  iconPosition: 'left',
  buttonPosition: 'right',
  groupLeafMinWidth: '120px',
};

const DEFAULT_FILTERS: FiltersConfig = {
  togglePosition: 'toolbar',
  collapsed: false,
  textPlaceholder: 'Поиск…',
  autocompletePlaceholder: 'Введите или выберите…',
  autocompleteMinLength: 2,
  autocompleteDelay: 300,
  autocompleteAllowAny: true,
  numberMode: 'decimal',
  currency: 'RUB',
  numberShowButtons: false,
  currencyFractionDigits: 2,
  /** Фильтровать даты по диапазону (от и до), а не по одному дню */
  dateRange: false,
  /** Где рисовать чекбокс «Выбрать все»: в шапке или в строке фильтров */
  checkAllPosition: 'header',
};

export const DEFAULT_CONFIG: SimpleTableConfig = {
  mode: 'local',
  dataKey: 'id',
  size: 'standard',
  theme: 'default',
  height: 600,
  locale: 'ru-RU',
  gridlines: true,
  striped: false,
  truncateAt: 30,
  scrollThreshold: 100,
  header: DEFAULT_HEADER,
  filters: DEFAULT_FILTERS,
  modules: {
    toolbar: true,
    refresh: true,
    sorting: true,
    filters: true,
    checkbox: false,
    rowSelect: true,
    infiniteScroll: false,
  },
  labels: { refresh: 'Обновить', empty: 'Нет данных', all: 'Все', info: 'Подробная информация' },
  icons: {
    yes: 'pi pi-check',
    no: 'pi pi-times',
    sortNone: 'pi pi-sort-alt',
    sortAsc: 'pi pi-sort-amount-up-alt',
    sortDesc: 'pi pi-sort-amount-down',
    info: 'pi pi-ellipsis-h',
    filtersCollapse: 'pi pi-chevron-up',
    filtersExpand: 'pi pi-chevron-down',
    empty: 'pi pi-inbox',
  },
  classes: {},
};

/** Глобальные настройки; задаются через provideSimpleTable({ defaults }) */
export const SIMPLE_TABLE_DEFAULTS = new InjectionToken<SimpleTableConfig>('SIMPLE_TABLE_DEFAULTS', {
  providedIn: 'root',
  factory: () => DEFAULT_CONFIG,
});

const isPlain = (v: unknown): v is Record<string, unknown> =>
  typeof v === 'object' && v !== null && Object.getPrototypeOf(v) === Object.prototype;

/** Глубокое слияние: объекты сливаются, всё остальное заменяется */
export function mergeConfig<C>(base: C, patch?: DeepPartial<C>): C {
  if (!patch) return base;
  const out: any = { ...base };
  for (const [key, value] of Object.entries(patch)) {
    if (value === undefined) continue;
    const current = (base as any)[key];
    out[key] = isPlain(value) && isPlain(current) ? mergeConfig(current, value as any) : value;
  }
  return out;
}

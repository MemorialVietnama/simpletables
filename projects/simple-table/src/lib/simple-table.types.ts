import { Signal } from '@angular/core';

export type DeepPartial<T> = {
  [K in keyof T]?: T[K] extends (...args: any[]) => any ? T[K] : T[K] extends object ? DeepPartial<T[K]> : T[K];
};

export type TableSize = 'small' | 'standard' | 'large';
export type TableAlign = 'left' | 'center' | 'right';
/** Позиция иконки относительно текста заголовка */
export type IconPosition = 'left' | 'right';
/** Где разместить кнопку активности относительно заголовка (или таблицы) */
export type ActionPosition = 'left' | 'right' | 'top' | 'bottom';
/** Где показать переключатель сворачивания строки фильтров */
export type FiltersTogglePosition = 'toolbar' | 'top' | 'bottom' | 'none';
/**
 * Типы фильтров в строке фильтров:
 * - `text` — поле поиска по подстроке
 * - `autocomplete` — подсказки при вводе
 * - `select` — один вариант из списка
 * - `multiselect` — несколько вариантов из списка
 * - `boolean` — Да / Нет
 * - `date` — одна дата
 * - `daterange` — диапазон дат (от и до)
 * - `number` — число с условием (≥, ≤, =)
 * - `numberRange` — диапазон чисел (от и до)
 * - `currency` — денежная сумма
 */
export type FilterType =
  | 'text'
  | 'autocomplete'
  | 'select'
  | 'multiselect'
  | 'boolean'
  | 'date'
  | 'daterange'
  | 'number'
  | 'numberRange'
  | 'currency';

export type ColumnType = 'text' | 'number' | 'currency' | 'date' | 'boolean';

/**
 * Как показать длинное значение ячейки:
 * - `bubble` — обрезанный текст, полный — во всплывающей подсказке при наведении
 * - `dialog` — обрезанный текст + кнопка, открывающая окно
 * - `button` — иконка, при наведении на неё показывается полный текст
 * - `title` — обрезанный текст + нативная подсказка браузера
 */
export type TooltipMode = 'bubble' | 'dialog' | 'button' | 'title';
/** Как сравнивать значение ячейки с числовым фильтром */
export type NumberMatch = 'eq' | 'gte' | 'lte';

export interface SelectOption<V = any> {
  label: string;
  value: V;
}

/** Кнопка активности вокруг заголовка колонки или группы */
export interface TableHeaderButton<T = any> {
  key: string;
  label?: string;
  icon?: string;
  title?: string;
  /** По умолчанию `config.header.buttonPosition` ('right') */
  position?: ActionPosition;
  disabled?: boolean;
  loading?: boolean | Signal<boolean>;
  command: (ctx: HeaderButtonContext<T>) => void;
}

/** Что получает command кнопки в заголовке */
export interface HeaderButtonContext<T = any> {
  column?: TableColumn<T>;
  group?: TableColumnGroup;
}

/**
 * Группа заголовков многоуровневой шапки. `columns` — field'ы колонок-листьев,
 * `groups` — вложенные группы (уровней столько, сколько вложенности).
 */
export interface TableColumnGroup<T = any> {
  header: string;
  /** Идентификатор для track и data-testid (по умолчанию — заголовок) */
  key?: string;
  icon?: string;
  iconPosition?: IconPosition;
  /** Выравнивание заголовка группы (по умолчанию — центр) */
  align?: TableAlign;
  /** Поле `field` колонок, которые входят в группу */
  columns?: string[];
  /** Вложенные группы */
  groups?: TableColumnGroup<T>[];
  /** Кнопки активности вокруг заголовка группы */
  buttons?: TableHeaderButton<T>[];
  class?: string;
}

/** Одна ячейка шапки: группа, колонка или чекбокс. colspan/rowspan уже посчитаны. */
export interface TableHeaderCell<T = any> {
  kind: 'checkbox' | 'group' | 'column';
  key: string;
  level: number;
  colspan: number;
  rowspan: number;
  text: string;
  icon?: string;
  iconPosition: IconPosition;
  align?: TableAlign;
  /** Класс выравнивания текста на `<th>` */
  alignClass: string;
  /** Классы контейнера содержимого: куда встали иконка и кнопки */
  layoutClass: string;
  buttons: TableHeaderButton<T>[];
  group?: TableColumnGroup<T>;
  col?: TableColumn<T>;
}

export interface TableHeaderRow<T = any> {
  index: number;
  cells: TableHeaderCell<T>[];
}

/** Описание колонки. Обязателен только `field`. */
export interface TableColumn<T = any> {
  /** Ключ в строке данных (поддерживает 'a.b.c') */
  field: string;
  header?: string;
  type?: ColumnType;
  width?: string;
  align?: TableAlign;
  sortable?: boolean;
  /** Иконка заголовка (по умолчанию — слева от текста) */
  headerIcon?: string;
  /** Позиция иконки заголовка; перебивает `config.header.iconPosition` */
  headerIconPosition?: IconPosition;
  /** Выравнивание самого заголовка; перебивает `config.header.align` */
  headerAlign?: TableAlign;
  /** Кнопки активности вокруг заголовка колонки */
  headerButtons?: TableHeaderButton<T>[];
  /** Ключ заголовка-группы, к которой относится колонка */
  groupHeader?: string;
  /** Фильтр во второй строке шапки */
  filter?: FilterType;
  /** Опции для filter: 'select' и 'autocomplete' */
  options?: SelectOption[];
  /** Placeholder поля фильтра */
  filterPlaceholder?: string;
  /** Для 'number' | 'currency': как сравнивать (по умолчанию 'gte' — «не меньше») */
  filterMatch?: NumberMatch;
  /** Код валюты для type/filter: 'currency' (по умолчанию 'RUB') */
  currency?: string;
  /** Длинный текст: 'bubble' — подсказка при наведении, 'dialog' — кнопка + окно */
  tooltip?: 'bubble' | 'dialog';
  /** Для type: 'boolean' — какое значение считать «да» (по умолчанию true) */
  trueValue?: unknown;
  hidden?: boolean;
  /** Свой формат вывода */
  format?: (value: any, row: T) => string;
  /** Доп. классы ячейки и заголовка */
  class?: string;
  headerClass?: string;
}

export interface TableButton<T = any> {
  key: string;
  label?: string;
  icon?: string;
  title?: string;
  /** Где показывать: слева (по умолчанию) или справа */
  position?: 'left' | 'right';
  /** Сколько строк должно быть выбрано: 'none' — всегда активна, 'one' — ровно одна, 'any' — одна и более */
  requires?: 'none' | 'one' | 'any';
  disabled?: boolean | ((selection: T[]) => boolean);
  loading?: boolean | Signal<boolean>;
  command: (selection: T[]) => void;
}

export interface SortState {
  field: string | null;
  order: 1 | -1 | null;
}

/** Настройки заголовков (шапки) */
export interface HeaderConfig {
  /** Выравнивание текста заголовков; 'inherit' — наследовать align колонки (по умолчанию) */
  align: TableAlign | 'inherit';
  /** Позиция иконки относительно текста заголовка */
  iconPosition: IconPosition;
  /** Позиция кнопок активностей относительно заголовка */
  buttonPosition: ActionPosition;
  /** Минимальная ширина колонки-листа в многоуровневой шапке */
  groupLeafMinWidth: string;
}

/** Настройки строки фильтров */
export interface FiltersConfig {
  /** Куда вставить кнопку сворачивания/разворачивания строки фильтров */
  togglePosition: FiltersTogglePosition;
  /** Свёрнута ли строка фильтров изначально */
  collapsed: boolean;
  /** Плейсхолдер текстового фильтра */
  textPlaceholder: string;
  /** Плейсхолдер autocomplete-фильтра */
  autocompletePlaceholder: string;
  /** Минимум символов для запуска autocomplete-подсказок */
  autocompleteMinLength: number;
  /** Задержка (мс) перед запросом подсказок */
  autocompleteDelay: number;
  /** Разрешить вводить произвольное значение, а не только из списка */
  autocompleteAllowAny: boolean;
  /** Режим числового фильтра: decimal или currency */
  numberMode: 'decimal' | 'currency';
  /** Код валюты для numberMode: 'currency' */
  currency: string;
  /** Показывать кнопки +/- у числового фильтра */
  numberShowButtons: boolean;
  /** Число знаков после запятой в денежном фильтре */
  currencyFractionDigits: number;
  /** Фильтровать даты по диапазону (от и до), а не по одному дню */
  dateRange: boolean;
  /** Где рисовать чекбокс «Выбрать все»: в шапке или в строке фильтров (если она есть) */
  checkAllPosition: 'header' | 'filters';
}

/** Слоты, у которых можно заменить CSS-классы */
export type TableSlot =
  | 'root'
  | 'toolbar'
  | 'toolbarEnd'
  | 'th'
  | 'thCheckbox'
  | 'thGroup'
  | 'thContent'
  | 'thIcon'
  | 'thButtons'
  | 'filterCell'
  | 'filtersToggle'
  | 'row'
  | 'rowActive'
  | 'rowChecked'
  | 'td'
  | 'tdCheckbox'
  | 'truncated'
  | 'emptyMessage';

export interface TableModules {
  /** Панель сверху (кнопки, хлебные крошки) */
  toolbar: boolean;
  /** Кнопка «Обновить» в панели */
  refresh: boolean;
  /** Сортировка по клику на заголовок (asc → desc → сброс) */
  sorting: boolean;
  /** Строка фильтров под шапкой */
  filters: boolean;
  /** Колонка чекбоксов + «выбрать все» */
  checkbox: boolean;
  /** Выбор одной строки кликом */
  rowSelect: boolean;
  /** Событие scrollTable при прокрутке до низа */
  infiniteScroll: boolean;
}

export interface SimpleTableConfig {
  /** local — таблица сама фильтрует и сортирует; remote — только шлёт события */
  mode: 'local' | 'remote';
  dataKey: string;
  size: TableSize;
  /**
   * Название темы — добавляет класс `st-theme-<theme>` на корень таблицы.
   * Темы объявляются в SCSS-файлах: `theme.scss` (базовая), `theme-ocean.scss`, `theme-sunset.scss`.
   */
  theme: string;
  /** px или любая CSS-величина */
  height: number | string;
  locale: string;
  gridlines: boolean;
  striped: boolean;
  /** Длина текста, после которой он обрезается (для колонок с tooltip) */
  truncateAt: number;
  /** За сколько px до низа срабатывает infiniteScroll */
  scrollThreshold: number;
  modules: TableModules;
  /** Настройки заголовков (шапки) */
  header: HeaderConfig;
  /** Настройки строки фильтров */
  filters: FiltersConfig;
  labels: { refresh: string; empty: string; all: string; info: string };
  icons: {
    yes: string;
    no: string;
    sortNone: string;
    sortAsc: string;
    sortDesc: string;
    info: string;
    /** Иконка сворачивания строки фильтров */
    filtersCollapse: string;
    /** Иконка разворачивания строки фильтров */
    filtersExpand: string;
    /** Иконка в сообщении «Нет данных» */
    empty: string;
  };
  /** Замена классов слотов целиком */
  classes: Partial<Record<TableSlot, string>>;
  /** Динамический класс строки */
  rowClass?: (row: any) => string;
}

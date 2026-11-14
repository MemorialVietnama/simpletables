import * as _angular_core from '@angular/core';
import { Signal, InjectionToken, TemplateRef, EnvironmentProviders } from '@angular/core';
import { Subject } from 'rxjs';
import * as _youngv_simple_table from '@youngv/simple-table';
import { MenuItem } from 'primeng/api';

type DeepPartial<T> = {
    [K in keyof T]?: T[K] extends (...args: any[]) => any ? T[K] : T[K] extends object ? DeepPartial<T[K]> : T[K];
};
type TableSize = 'small' | 'standard' | 'large';
type TableAlign = 'left' | 'center' | 'right';
/** Позиция иконки относительно текста заголовка */
type IconPosition = 'left' | 'right';
/** Где разместить кнопку активности относительно заголовка (или таблицы) */
type ActionPosition = 'left' | 'right' | 'top' | 'bottom';
/** Где показать переключатель сворачивания строки фильтров */
type FiltersTogglePosition = 'toolbar' | 'top' | 'bottom' | 'none';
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
type FilterType = 'text' | 'autocomplete' | 'select' | 'multiselect' | 'boolean' | 'date' | 'daterange' | 'number' | 'numberRange' | 'currency';
type ColumnType = 'text' | 'number' | 'currency' | 'date' | 'boolean';
/**
 * Как показать длинное значение ячейки:
 * - `bubble` — обрезанный текст, полный — во всплывающей подсказке при наведении
 * - `dialog` — обрезанный текст + кнопка, открывающая окно
 * - `button` — иконка, при наведении на неё показывается полный текст
 * - `title` — обрезанный текст + нативная подсказка браузера
 */
type TooltipMode = 'bubble' | 'dialog' | 'button' | 'title';
/** Как сравнивать значение ячейки с числовым фильтром */
type NumberMatch = 'eq' | 'gte' | 'lte';
interface SelectOption<V = any> {
    label: string;
    value: V;
}
/** Кнопка активности вокруг заголовка колонки или группы */
interface TableHeaderButton<T = any> {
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
interface HeaderButtonContext<T = any> {
    column?: TableColumn<T>;
    group?: TableColumnGroup;
}
/**
 * Группа заголовков многоуровневой шапки. `columns` — field'ы колонок-листьев,
 * `groups` — вложенные группы (уровней столько, сколько вложенности).
 */
interface TableColumnGroup<T = any> {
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
interface TableHeaderCell<T = any> {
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
interface TableHeaderRow<T = any> {
    index: number;
    cells: TableHeaderCell<T>[];
}
/** Описание колонки. Обязателен только `field`. */
interface TableColumn<T = any> {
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
interface TableButton<T = any> {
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
interface SortState {
    field: string | null;
    order: 1 | -1 | null;
}
/** Настройки заголовков (шапки) */
interface HeaderConfig {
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
interface FiltersConfig {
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
type TableSlot = 'root' | 'toolbar' | 'toolbarEnd' | 'th' | 'thCheckbox' | 'thGroup' | 'thContent' | 'thIcon' | 'thButtons' | 'filterCell' | 'filtersToggle' | 'row' | 'rowActive' | 'rowChecked' | 'td' | 'tdCheckbox' | 'truncated' | 'emptyMessage';
interface TableModules {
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
interface SimpleTableConfig {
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
    labels: {
        refresh: string;
        empty: string;
        all: string;
        info: string;
    };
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

/** Классы по умолчанию. Любой слот можно заменить через `config.classes`. */
declare const DEFAULT_CLASSES: Record<TableSlot, string>;
declare const DEFAULT_CONFIG: SimpleTableConfig;
/** Глобальные настройки; задаются через provideSimpleTable({ defaults }) */
declare const SIMPLE_TABLE_DEFAULTS: InjectionToken<SimpleTableConfig>;
/** Глубокое слияние: объекты сливаются, всё остальное заменяется */
declare function mergeConfig<C>(base: C, patch?: DeepPartial<C>): C;

/**
 * Всё состояние и логика таблицы живут здесь. Сервис создаётся на КАЖДЫЙ компонент
 * (providers: [SimpleTableService]), поэтому несколько таблиц на странице не мешают друг другу.
 *
 * Получить его снаружи:
 *   table = viewChild.required(SimpleTable);
 *   this.table().service.configure({ modules: { checkbox: true } });
 *   this.table().service.columns.set([...]);
 */
declare class SimpleTableService<T = any> {
    private readonly defaults;
    readonly config: _angular_core.WritableSignal<SimpleTableConfig>;
    readonly columns: _angular_core.WritableSignal<TableColumn<T>[]>;
    /** Верхний уровень многоуровневой шапки; колонки, не вошедшие в группы, рисуются до них */
    readonly headerGroups: _angular_core.WritableSignal<TableColumnGroup<T>[]>;
    readonly buttons: _angular_core.WritableSignal<TableButton<T>[]>;
    readonly data: _angular_core.WritableSignal<T[]>;
    readonly filters: _angular_core.WritableSignal<Record<string, unknown>>;
    readonly sort: _angular_core.WritableSignal<SortState>;
    readonly selected: _angular_core.WritableSignal<T | null>;
    readonly checked: _angular_core.WritableSignal<T[]>;
    /** Свёрнута ли строка фильтров; первоначально — из `config.filters.collapsed` */
    readonly filtersCollapsed: _angular_core.WritableSignal<boolean>;
    readonly sort$: Subject<SortState>;
    readonly filter$: Subject<Record<string, unknown>>;
    readonly refresh$: Subject<void>;
    readonly selection$: Subject<T[]>;
    readonly headerButton$: Subject<HeaderButtonContext<T>>;
    readonly visibleColumns: _angular_core.Signal<TableColumn<T>[]>;
    /**
     * Дерево групп шапки: явный `headerGroups`, либо — если он пуст — автоматически
     * собранный из `column.groupHeader` (плоский уровень).
     */
    readonly groupTree: _angular_core.Signal<TableColumnGroup<T>[]>;
    /** Колонки в порядке отрисовки: сначала не сгруппированные, затем обход дерева групп */
    readonly orderedColumns: _angular_core.Signal<TableColumn<T>[]>;
    /** Строки многоуровневой шапки (посчитанные colspan/rowspan) */
    readonly headerRows: _angular_core.Signal<TableHeaderRow<T>[]>;
    /** Одна строка шапки без групп: чекбокс + все колонки */
    private flatHeaderCells;
    /** Чекбокс-ячейка для строки фильтров */
    readonly filterCheckboxCell: TableHeaderCell<T>;
    /** Есть ли многоуровневая шапка (тогда сортировка и фильтры работают иначе) */
    readonly isGroupedHeader: _angular_core.Signal<boolean>;
    readonly rows: _angular_core.Signal<T[]>;
    /** Что считается выбранным: отмеченные чекбоксами, иначе кликнутая строка */
    readonly selection: _angular_core.Signal<T[]>;
    readonly allChecked: _angular_core.Signal<boolean>;
    configure(patch: DeepPartial<SimpleTableConfig>): void;
    cls(slot: TableSlot, extra?: string | false | null): string;
    setData(data: T[]): void;
    key(row: T): unknown;
    value(row: T, col: TableColumn<T>): any;
    text(row: T, col: TableColumn<T>): string;
    isLong(text: string): boolean;
    short(text: string): boolean | string;
    isTrue(row: T, col: TableColumn<T>): boolean;
    private isFieldVisible;
    private isFieldGrouped;
    private groupDepth;
    /** Класс контейнера содержимого `<th>`: иконка, текст и кнопки в одну строку */
    private cellLayout;
    private columnCell;
    /** Класс `<th>` ячейки шапки: колонки, группы и чекбокса */
    thClass(cell: TableHeaderCell<T>): string;
    /** Минимальная ширина колонки-листа под многоуровневой шапкой */
    leafWidth(col: TableColumn<T>): string | null;
    /** Кнопки заголовка в указанной позиции (по умолчанию — `config.header.buttonPosition`) */
    buttonsAt(cell: TableHeaderCell<T>, position: ActionPosition): TableHeaderCell<T>['buttons'];
    runHeaderButton(cell: TableHeaderCell<T>, button: TableHeaderCell<T>['buttons'][number], event?: Event): void;
    isHeaderButtonLoading(button: TableHeaderCell<T>['buttons'][number]): boolean;
    /** Состояние сворачивания инициализируется один раз из конфига */
    initFiltersCollapsed(): void;
    toggleFilters(): void;
    /** Кнопка сворачивания показывается только когда есть что сворачивать */
    filtersToggleVisible(): boolean;
    /** Есть ли колонки с фильтрами — нужно ли рисовать строку фильтров */
    readonly showFiltersRow: _angular_core.Signal<boolean>;
    /**
     * Куда рисовать чекбокс «Выбрать все». В строку фильтров — только когда она
     * реально видима; при `checkAllPosition: 'filters'` и свёрнутых фильтрах чекбокс
     * остаётся в шапке, чтобы «выбрать все» не исчезал вместе со строкой.
     */
    readonly checkAllInFilters: _angular_core.Signal<boolean>;
    /** Подсказки autocomplete: локальный отбор из `col.options` */
    suggest(col: TableColumn<T>, query: string): NonNullable<TableColumn<T>['options']>;
    toggleSort(col: TableColumn<T>): void;
    ariaSort(col: TableColumn<T>): 'none' | 'ascending' | 'descending';
    sortIcon(col: TableColumn<T>): string;
    setFilter(field: string, value: unknown): void;
    /** Для числовых фильтров: пустое значение поля ≠ 0 */
    filterValue(field: string): unknown;
    /**Placeholder поля фильтра: у колонки приоритет над конфигом */
    filterPlaceholder(col: TableColumn<T>): string;
    isChecked(row: T): boolean;
    /** Клик по строке: выбрать / снять выбор. Сбрасывает чекбоксы. */
    select(row: T): void;
    check(row: T, on: boolean): void;
    checkAll(on: boolean): void;
    rowClass(row: T): string;
    isButtonDisabled(b: TableButton<T>): boolean;
    isButtonLoading(b: TableButton<T>): boolean;
    runButton(b: TableButton<T>): void;
    refresh(): void;
    private filterRows;
    private matchFilter;
    private sameDay;
    private sortRows;
    static ɵfac: _angular_core.ɵɵFactoryDeclaration<SimpleTableService<any>, never>;
    static ɵprov: _angular_core.ɵɵInjectableDeclaration<SimpleTableService<any>>;
}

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
declare class StCellDirective {
    readonly name: _angular_core.InputSignal<string>;
    readonly tpl: TemplateRef<any>;
    static ɵfac: _angular_core.ɵɵFactoryDeclaration<StCellDirective, never>;
    static ɵdir: _angular_core.ɵɵDirectiveDeclaration<StCellDirective, "ng-template[stCell]", never, { "name": { "alias": "stCell"; "required": true; "isSignal": true; }; }, {}, never, never, true, never>;
}
/**
 * Свой заголовок колонки:
 *   <ng-template stHeader="status" let-col>...</ng-template>
 */
declare class StHeaderDirective {
    readonly name: _angular_core.InputSignal<string>;
    readonly tpl: TemplateRef<any>;
    static ɵfac: _angular_core.ɵɵFactoryDeclaration<StHeaderDirective, never>;
    static ɵdir: _angular_core.ɵɵDirectiveDeclaration<StHeaderDirective, "ng-template[stHeader]", never, { "name": { "alias": "stHeader"; "required": true; "isSignal": true; }; }, {}, never, never, true, never>;
}

/**
 * Универсальная таблица. Один шаблон — функциональность включается через `tableConfig.modules`.
 *
 * ```html
 * <lib-simple-table
 *   [tableData]="rows"
 *   [tableColumns]="columns"
 *   [headerGroups]="groups"
 *   [tableConfig]="{ modules: { checkbox: true, infiniteScroll: true } }"
 *   (scrollTable)="loadMore()" />
 * ```
 */
declare class SimpleTable<T extends Record<string, any> = any> {
    /** Состояние и методы таблицы. Через него можно настраивать таблицу из кода. */
    readonly service: SimpleTableService<T>;
    private readonly defaults;
    private readonly host;
    private readonly destroyRef;
    readonly tableData: _angular_core.InputSignal<T[]>;
    readonly tableColumns: _angular_core.InputSignal<TableColumn<T>[]>;
    /** Верхний уровень многоуровневой шапки */
    readonly headerGroups: _angular_core.InputSignal<TableColumnGroup<T>[]>;
    readonly tableButtons: _angular_core.InputSignal<TableButton<T>[]>;
    readonly tableConfig: _angular_core.InputSignal<DeepPartial<SimpleTableConfig>>;
    readonly breadcrumb: _angular_core.InputSignal<MenuItem[]>;
    readonly isTableLoading: _angular_core.InputSignal<boolean>;
    /** Для infiniteScroll: false — больше данных нет, события не шлём */
    readonly hasMore: _angular_core.InputSignal<boolean>;
    readonly scrollTable: _angular_core.OutputEmitterRef<void>;
    readonly sortTable: _angular_core.OutputRef<_youngv_simple_table.SortState>;
    readonly filterTable: _angular_core.OutputRef<Record<string, unknown>>;
    readonly refreshTable: _angular_core.OutputRef<void>;
    readonly selectRowChange: _angular_core.OutputRef<T[]>;
    readonly headerButtonTable: _angular_core.OutputRef<_youngv_simple_table.HeaderButtonContext<T>>;
    private readonly cellTpls;
    private readonly headerTpls;
    private readonly cellMap;
    private readonly headerMap;
    protected readonly cfg: _angular_core.WritableSignal<SimpleTableConfig>;
    protected readonly m: _angular_core.Signal<_youngv_simple_table.TableModules>;
    protected readonly rootClass: _angular_core.Signal<string>;
    protected readonly height: _angular_core.Signal<string>;
    protected readonly pSize: _angular_core.Signal<"small" | "large" | undefined>;
    protected readonly colspan: _angular_core.Signal<number>;
    protected readonly leftButtons: _angular_core.Signal<TableButton<T>[]>;
    protected readonly rightButtons: _angular_core.Signal<TableButton<T>[]>;
    protected readonly infoOpen: _angular_core.WritableSignal<boolean>;
    protected readonly infoText: _angular_core.WritableSignal<string>;
    /** Подсказки autocomplete последнего запросившего фильтра */
    private readonly suggestState;
    constructor();
    private readonly onScroll;
    protected cellTpl(field: string): _angular_core.TemplateRef<any> | undefined;
    protected headerTpl(field: string): _angular_core.TemplateRef<any> | undefined;
    protected align(col: TableColumn<T>): string;
    /** Подсказки autocomplete: только для того фильтра, который их запросил */
    protected suggestions(col: TableColumn<T>): SelectOption[];
    /** Локальный autocomplete: отбор из `col.options` по подстроке */
    protected onSuggest(col: TableColumn<T>, query: string): void;
    protected openInfo(text: string): void;
    static ɵfac: _angular_core.ɵɵFactoryDeclaration<SimpleTable<any>, never>;
    static ɵcmp: _angular_core.ɵɵComponentDeclaration<SimpleTable<any>, "lib-simple-table", never, { "tableData": { "alias": "tableData"; "required": false; "isSignal": true; }; "tableColumns": { "alias": "tableColumns"; "required": false; "isSignal": true; }; "headerGroups": { "alias": "headerGroups"; "required": false; "isSignal": true; }; "tableButtons": { "alias": "tableButtons"; "required": false; "isSignal": true; }; "tableConfig": { "alias": "tableConfig"; "required": false; "isSignal": true; }; "breadcrumb": { "alias": "breadcrumb"; "required": false; "isSignal": true; }; "isTableLoading": { "alias": "isTableLoading"; "required": false; "isSignal": true; }; "hasMore": { "alias": "hasMore"; "required": false; "isSignal": true; }; }, { "scrollTable": "scrollTable"; "sortTable": "sortTable"; "filterTable": "filterTable"; "refreshTable": "refreshTable"; "selectRowChange": "selectRowChange"; "headerButtonTable": "headerButtonTable"; }, ["cellTpls", "headerTpls"], ["[stToolbar]"], true, never>;
}

interface ProvideSimpleTableOptions {
    /** Глобальные настройки для всех таблиц приложения */
    defaults?: DeepPartial<SimpleTableConfig>;
    /** Пресет темы PrimeNG (по умолчанию Aura) */
    preset?: any;
    /** Селектор тёмной темы; false — отключить (по умолчанию .app-dark) */
    darkModeSelector?: string | false;
}
/** Один провайдер: PrimeNG + тема + анимации + дефолты таблицы */
declare function provideSimpleTable(options?: ProvideSimpleTableOptions): EnvironmentProviders;

export { DEFAULT_CLASSES, DEFAULT_CONFIG, SIMPLE_TABLE_DEFAULTS, SimpleTable, SimpleTableService, StCellDirective, StHeaderDirective, mergeConfig, provideSimpleTable };
export type { ActionPosition, ColumnType, DeepPartial, FilterType, FiltersConfig, FiltersTogglePosition, HeaderButtonContext, HeaderConfig, IconPosition, NumberMatch, ProvideSimpleTableOptions, SelectOption, SimpleTableConfig, SortState, TableAlign, TableButton, TableColumn, TableColumnGroup, TableHeaderButton, TableHeaderCell, TableHeaderRow, TableModules, TableSize, TableSlot, TooltipMode };

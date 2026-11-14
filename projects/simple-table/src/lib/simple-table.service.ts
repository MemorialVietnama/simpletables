import { computed, inject, Injectable, signal } from '@angular/core';
import { Subject } from 'rxjs';
import { DEFAULT_CLASSES, mergeConfig, SIMPLE_TABLE_DEFAULTS } from './simple-table.defaults';
import {
  ActionPosition,
  DeepPartial,
  HeaderButtonContext,
  SimpleTableConfig,
  SortState,
  TableAlign,
  TableButton,
  TableColumn,
  TableColumnGroup,
  TableHeaderCell,
  TableHeaderRow,
  TableSlot,
} from './simple-table.types';
import { compare, getPath, isEmpty, toDate } from './simple-table.utils';

const ALIGN: Record<TableAlign, string> = { left: 'text-left', center: 'text-center', right: 'text-right' };
const JUSTIFY: Record<TableAlign, string> = { left: 'justify-start', center: 'justify-center', right: 'justify-end' };

/**
 * Всё состояние и логика таблицы живут здесь. Сервис создаётся на КАЖДЫЙ компонент
 * (providers: [SimpleTableService]), поэтому несколько таблиц на странице не мешают друг другу.
 *
 * Получить его снаружи:
 *   table = viewChild.required(SimpleTable);
 *   this.table().service.configure({ modules: { checkbox: true } });
 *   this.table().service.columns.set([...]);
 */
@Injectable()
export class SimpleTableService<T = any> {
  private readonly defaults = inject(SIMPLE_TABLE_DEFAULTS);

  // ---- состояние (всё — сигналы, можно читать и менять снаружи) ----
  readonly config = signal<SimpleTableConfig>(this.defaults);
  readonly columns = signal<TableColumn<T>[]>([]);
  /** Верхний уровень многоуровневой шапки; колонки, не вошедшие в группы, рисуются до них */
  readonly headerGroups = signal<TableColumnGroup<T>[]>([]);
  readonly buttons = signal<TableButton<T>[]>([]);
  readonly data = signal<T[]>([]);
  readonly filters = signal<Record<string, unknown>>({});
  readonly sort = signal<SortState>({ field: null, order: null });
  readonly selected = signal<T | null>(null);
  readonly checked = signal<T[]>([]);
  /** Свёрнута ли строка фильтров; первоначально — из `config.filters.collapsed` */
  readonly filtersCollapsed = signal(false);

  // ---- события (компонент превращает их в @Output) ----
  readonly sort$ = new Subject<SortState>();
  readonly filter$ = new Subject<Record<string, unknown>>();
  readonly refresh$ = new Subject<void>();
  readonly selection$ = new Subject<T[]>();
  readonly headerButton$ = new Subject<HeaderButtonContext<T>>();

  // ---- производные значения ----
  readonly visibleColumns = computed(() => this.columns().filter((c) => !c.hidden));

  /**
   * Дерево групп шапки: явный `headerGroups`, либо — если он пуст — автоматически
   * собранный из `column.groupHeader` (плоский уровень).
   */
  readonly groupTree = computed<TableColumnGroup<T>[]>(() => {
    const explicit = this.headerGroups();
    if (explicit.length) return explicit;
    const map = new Map<string, TableColumnGroup<T>>();
    for (const col of this.columns()) {
      const key = col.groupHeader;
      if (!key) continue;
      let g = map.get(key);
      if (!g) map.set(key, (g = { header: key, key, columns: [] }));
      g.columns!.push(col.field);
    }
    return [...map.values()];
  });

  /** Колонки в порядке отрисовки: сначала не сгруппированные, затем обход дерева групп */
  readonly orderedColumns = computed<TableColumn<T>[]>(() => {
    const byField = new Map(this.visibleColumns().map((c) => [c.field, c]));
    const used = new Set<string>();
    const out: TableColumn<T>[] = [];
    const collect = (fields?: string[]) => {
      for (const f of fields ?? []) {
        const col = byField.get(f);
        if (col && !used.has(f)) {
          used.add(f);
          out.push(col);
        }
      }
    };
    const walk = (groups: TableColumnGroup<T>[]) => {
      for (const g of groups) {
        collect(g.columns);
        walk(g.groups ?? []);
      }
    };
    // не сгруппированные — в исходном порядке и первыми
    const grouped = new Set<string>();
    const mark = (groups: TableColumnGroup<T>[]) => {
      for (const g of groups) {
        (g.columns ?? []).forEach((f) => grouped.add(f));
        mark(g.groups ?? []);
      }
    };
    mark(this.groupTree());
    this.visibleColumns().forEach((c) => !grouped.has(c.field) && (used.add(c.field), out.push(c)));
    walk(this.groupTree());
    return out;
  });

  /** Строки многоуровневой шапки (посчитанные colspan/rowspan) */
  readonly headerRows = computed<TableHeaderRow<T>[]>(() => {
    const cfg = this.config();
    const levels = this.groupDepth(this.groupTree());
    // Строка листьев есть всегда, поэтому строк на одну больше, чем уровней групп
    const depth = levels + 1;

    if (!levels) {
      return [{ index: 0, cells: this.flatHeaderCells(1) }];
    }

    const rows: TableHeaderCell<T>[][] = Array.from({ length: depth }, () => []);
    const push = (cell: TableHeaderCell<T>) => (rows[cell.level] ??= []).push(cell);
    const leafCount = (g: TableColumnGroup<T>): number =>
      (g.columns ?? []).filter((f) => this.isFieldVisible(f)).length + (g.groups ?? []).reduce((n, s) => n + leafCount(s), 0);
    const byField = new Map(this.visibleColumns().map((c) => [c.field, c]));

    const walk = (groups: TableColumnGroup<T>[], level: number) => {
      for (const g of groups) {
        if (!leafCount(g)) continue;
        push({
          kind: 'group',
          key: g.key ?? g.header,
          level,
          colspan: leafCount(g),
          // группа всегда занимает одну строку: под ней листья или вложенные группы
          rowspan: 1,
          text: g.header,
          icon: g.icon,
          iconPosition: g.iconPosition ?? cfg.header.iconPosition,
          align: g.align,
          alignClass: g.align ? ALIGN[g.align] : '',
          layoutClass: this.cellLayout(g.align ?? 'center'),
          buttons: g.buttons ?? [],
          group: g,
        });
        // свои колонки — сразу под группой и на всю оставшуюся высоту; порядок тот же, что в `orderedColumns`
        const ownRowspan = depth - level - 1;
        (g.columns ?? []).forEach((f) => {
          const col = byField.get(f);
          if (col) push(this.columnCell(col, level + 1, ownRowspan));
        });
        walk((g.groups ?? []).filter((s) => leafCount(s) > 0), level + 1);
      }
    };

    if (cfg.modules.checkbox) {
      push({
        kind: 'checkbox',
        key: '$checkbox',
        level: 0,
        colspan: 1,
        rowspan: depth,
        text: '',
        iconPosition: cfg.header.iconPosition,
        alignClass: '',
        layoutClass: '',
        buttons: [],
      });
    }
    this.orderedColumns()
      .filter((c) => !this.isFieldGrouped(c.field))
      .forEach((col) => push(this.columnCell(col, 0, depth)));
    walk(this.groupTree(), 0);

    return rows.filter((r) => r.length).map((cells, index) => ({ index, cells }));
  });

  /** Одна строка шапки без групп: чекбокс + все колонки */
  private flatHeaderCells(rowspan: number): TableHeaderCell<T>[] {
    const cfg = this.config();
    const checkbox: TableHeaderCell<T> = {
      kind: 'checkbox',
      key: '$checkbox',
      level: 0,
      colspan: 1,
      rowspan,
      text: '',
      iconPosition: cfg.header.iconPosition,
      alignClass: '',
      layoutClass: '',
      buttons: [],
    };
    return [
      ...(cfg.modules.checkbox ? [checkbox] : []),
      ...this.orderedColumns().map((c) => this.columnCell(c, 0, rowspan)),
    ];
  }

  /** Чекбокс-ячейка для строки фильтров */
  readonly filterCheckboxCell: TableHeaderCell<T> = Object.freeze({
    kind: 'checkbox',
    key: '$filterCheckbox',
    level: 0,
    colspan: 1,
    rowspan: 1,
    text: '',
    iconPosition: 'left',
    alignClass: '',
    layoutClass: '',
    buttons: [],
  });

  /** Есть ли многоуровневая шапка (тогда сортировка и фильтры работают иначе) */
  readonly isGroupedHeader = computed(() => this.groupDepth(this.groupTree()) > 0);

  readonly rows = computed(() => {
    const { mode, modules } = this.config();
    const data = this.data();
    if (mode === 'remote') return data;
    return modules.sorting ? this.sortRows(modules.filters ? this.filterRows(data) : data) : modules.filters ? this.filterRows(data) : data;
  });

  /** Что считается выбранным: отмеченные чекбоксами, иначе кликнутая строка */
  readonly selection = computed<T[]>(() => {
    if (this.checked().length) return this.checked();
    const s = this.selected();
    return s ? [s] : [];
  });

  readonly allChecked = computed(() => this.rows().length > 0 && this.rows().every((r) => this.isChecked(r)));

  // ---- конфигурация ----
  configure(patch: DeepPartial<SimpleTableConfig>): void {
    this.config.update((c) => mergeConfig(c, patch));
  }

  cls(slot: TableSlot, extra?: string | false | null): string {
    return [this.config().classes[slot] ?? DEFAULT_CLASSES[slot], extra].filter(Boolean).join(' ');
  }

  // ---- данные ----
  setData(data: T[]): void {
    this.data.set(data);
    // Выбор переживает догрузку данных, но отбрасывает строки, которых больше нет
    const keys = new Set(data.map((r) => this.key(r)));
    this.checked.update((list) => list.filter((r) => keys.has(this.key(r))));
    const sel = this.selected();
    if (sel && !keys.has(this.key(sel))) this.selected.set(null);
  }

  key(row: T): unknown {
    return getPath(row, this.config().dataKey);
  }

  // ---- значения ячеек ----
  value(row: T, col: TableColumn<T>): any {
    return getPath(row, col.field);
  }

  text(row: T, col: TableColumn<T>): string {
    const v = this.value(row, col);
    if (col.format) return col.format(v, row);
    if (isEmpty(v)) return '';
    const locale = this.config().locale;
    if (col.type === 'date') return toDate(v)?.toLocaleDateString(locale, { day: '2-digit', month: '2-digit', year: 'numeric' }) ?? '';
    if (col.type === 'number') return new Intl.NumberFormat(locale).format(Number(v));
    if (col.type === 'currency')
      return new Intl.NumberFormat(locale, { style: 'currency', currency: col.currency ?? this.config().filters.currency }).format(Number(v));
    return String(v);
  }

  isLong(text: string): boolean {
    return text.length > this.config().truncateAt;
  }

  short(text: string): boolean | string {
    return this.isLong(text) ? text.slice(0, this.config().truncateAt) + '…' : text;
  }

  isTrue(row: T, col: TableColumn<T>): boolean {
    return this.value(row, col) === (col.trueValue ?? true);
  }

  // ---- заголовки ----
  private isFieldVisible(field: string): boolean {
    return this.visibleColumns().some((c) => c.field === field);
  }

  private isFieldGrouped(field: string): boolean {
    let found = false;
    const walk = (groups: TableColumnGroup<T>[]) => {
      for (const g of groups) {
        if ((g.columns ?? []).includes(field)) found = true;
        walk(g.groups ?? []);
      }
    };
    walk(this.groupTree());
    return found;
  }

  private groupDepth(groups: TableColumnGroup<T>[]): number {
    if (!groups.length) return 0;
    return 1 + Math.max(0, ...groups.map((g) => this.groupDepth(g.groups ?? [])));
  }

  /** Класс контейнера содержимого `<th>`: иконка, текст и кнопки в одну строку */
  private cellLayout(align: TableAlign): string {
    return `flex items-center gap-1.5 ${JUSTIFY[align]}`;
  }

  private columnCell(col: TableColumn<T>, level: number, rowspan: number): TableHeaderCell<T> {
    const cfg = this.config();
    const align: TableAlign = col.headerAlign ?? (cfg.header.align === 'inherit' ? (col.align ?? 'left') : cfg.header.align);
    return {
      kind: 'column',
      key: col.field,
      level,
      colspan: 1,
      rowspan,
      text: col.header ?? col.field,
      icon: col.headerIcon,
      iconPosition: col.headerIconPosition ?? cfg.header.iconPosition,
      align,
      alignClass: ALIGN[align],
      layoutClass: this.cellLayout(align),
      buttons: col.headerButtons ?? [],
      col,
    };
  }

  /** Класс `<th>` ячейки шапки: колонки, группы и чекбокса */
  thClass(cell: TableHeaderCell<T>): string {
    const sortable = this.config().modules.sorting && !!cell.col?.sortable;
    return [
      this.cls('th'),
      cell.kind === 'group' && this.cls('thGroup'),
      cell.alignClass,
      cell.col?.headerClass,
      sortable && 'st-th-sortable',
    ]
      .filter(Boolean)
      .join(' ');
  }

  /** Минимальная ширина колонки-листа под многоуровневой шапкой */
  leafWidth(col: TableColumn<T>): string | null {
    return col.width ?? (this.isGroupedHeader() ? this.config().header.groupLeafMinWidth : null);
  }

  /** Кнопки заголовка в указанной позиции (по умолчанию — `config.header.buttonPosition`) */
  buttonsAt(cell: TableHeaderCell<T>, position: ActionPosition): TableHeaderCell<T>['buttons'] {
    const def = this.config().header.buttonPosition;
    return cell.buttons.filter((b) => (b.position ?? def) === position);
  }

  runHeaderButton(cell: TableHeaderCell<T>, button: TableHeaderCell<T>['buttons'][number], event?: Event): void {
    event?.stopPropagation();
    const ctx: HeaderButtonContext<T> = { column: cell.col, group: cell.group };
    if (!button.disabled) button.command(ctx);
    this.headerButton$.next(ctx);
  }

  isHeaderButtonLoading(button: TableHeaderCell<T>['buttons'][number]): boolean {
    return typeof button.loading === 'function' ? button.loading() : !!button.loading;
  }

  // ---- строка фильтров ----
  /** Состояние сворачивания инициализируется один раз из конфига */
  initFiltersCollapsed(): void {
    this.filtersCollapsed.set(this.config().filters.collapsed);
  }

  toggleFilters(): void {
    this.filtersCollapsed.update((v) => !v);
  }

  /** Кнопка сворачивания показывается только когда есть что сворачивать */
  filtersToggleVisible(): boolean {
    const cfg = this.config();
    return cfg.modules.filters && cfg.filters.togglePosition !== 'none' && this.visibleColumns().some((c) => !!c.filter);
  }

  /** Есть ли колонки с фильтрами — нужно ли рисовать строку фильтров */
  readonly showFiltersRow = computed(() => {
    const cfg = this.config();
    return cfg.modules.filters && !this.filtersCollapsed() && this.visibleColumns().some((c) => !!c.filter);
  });

  /**
   * Куда рисовать чекбокс «Выбрать все». В строку фильтров — только когда она
   * реально видима; при `checkAllPosition: 'filters'` и свёрнутых фильтрах чекбокс
   * остаётся в шапке, чтобы «выбрать все» не исчезал вместе со строкой.
   */
  readonly checkAllInFilters = computed(() => {
    const cfg = this.config();
    return cfg.modules.checkbox && cfg.filters.checkAllPosition === 'filters' && this.showFiltersRow();
  });

  /** Подсказки autocomplete: локальный отбор из `col.options` */
  suggest(col: TableColumn<T>, query: string): NonNullable<TableColumn<T>['options']> {
    const q = (query ?? '').trim().toLowerCase();
    const opts = col.options ?? [];
    return q ? opts.filter((o) => String(o.label).toLowerCase().includes(q)) : opts;
  }

  // ---- сортировка: asc → desc → сброс ----
  toggleSort(col: TableColumn<T>): void {
    const { modules } = this.config();
    if (!modules.sorting || !col.sortable) return;
    const { field, order } = this.sort();
    const next = field !== col.field ? 1 : order === 1 ? -1 : null;
    const state: SortState = { field: next ? col.field : null, order: next };
    this.sort.set(state);
    this.sort$.next(state);
  }

  ariaSort(col: TableColumn<T>): 'none' | 'ascending' | 'descending' {
    const { field, order } = this.sort();
    if (field !== col.field) return 'none';
    return order === 1 ? 'ascending' : 'descending';
  }

  sortIcon(col: TableColumn<T>): string {
    const icons = this.config().icons;
    const s = this.ariaSort(col);
    return s === 'ascending' ? icons.sortAsc : s === 'descending' ? icons.sortDesc : icons.sortNone;
  }

  // ---- фильтры ----
  setFilter(field: string, value: unknown): void {
    this.filters.update((f) => {
      const next = { ...f };
      if (isEmpty(value) || (Array.isArray(value) && !value.length)) delete next[field];
      else next[field] = value;
      return next;
    });
    this.filter$.next(this.filters());
  }

  /** Для числовых фильтров: пустое значение поля ≠ 0 */
  filterValue(field: string): unknown {
    return this.filters()[field] ?? null;
  }

  /**Placeholder поля фильтра: у колонки приоритет над конфигом */
  filterPlaceholder(col: TableColumn<T>): string {
    const f = this.config().filters;
    if (col.filterPlaceholder) return col.filterPlaceholder;
    switch (col.filter) {
      case 'autocomplete':
        return f.autocompletePlaceholder;
      case 'number':
      case 'currency':
        return col.filterMatch === 'eq' ? f.textPlaceholder : `≥ ${f.numberMode === 'currency' ? f.currency : ''}`.trim();
      default:
        return '';
    }
  }

  // ---- выбор ----
  isChecked(row: T): boolean {
    const k = this.key(row);
    return this.checked().some((r) => this.key(r) === k);
  }

  /** Клик по строке: выбрать / снять выбор. Сбрасывает чекбоксы. */
  select(row: T): void {
    if (!this.config().modules.rowSelect) return;
    const same = this.selected() !== null && this.key(this.selected()!) === this.key(row);
    this.checked.set([]);
    this.selected.set(same ? null : row);
    this.selection$.next(this.selection());
  }

  check(row: T, on: boolean): void {
    this.selected.set(null);
    this.checked.update((list) => (on ? [...list, row] : list.filter((r) => this.key(r) !== this.key(row))));
    this.selection$.next(this.selection());
  }

  checkAll(on: boolean): void {
    this.selected.set(null);
    this.checked.set(on ? [...this.rows()] : []);
    this.selection$.next(this.selection());
  }

  rowClass(row: T): string {
    const checked = this.isChecked(row);
    const sel = this.selected();
    const active = !checked && sel !== null && this.key(sel) === this.key(row);
    return [this.cls('row'), checked && this.cls('rowChecked'), active && this.cls('rowActive'), this.config().rowClass?.(row)]
      .filter(Boolean)
      .join(' ');
  }

  // ---- кнопки ----
  isButtonDisabled(b: TableButton<T>): boolean {
    const n = this.selection().length;
    const need = b.requires ?? 'one';
    if (need === 'one' && n !== 1) return true;
    if (need === 'any' && n < 1) return true;
    return typeof b.disabled === 'function' ? b.disabled(this.selection()) : !!b.disabled;
  }

  isButtonLoading(b: TableButton<T>): boolean {
    return typeof b.loading === 'function' ? b.loading() : !!b.loading;
  }

  runButton(b: TableButton<T>): void {
    b.command(this.selection());
  }

  // ---- сброс ----
  refresh(): void {
    this.filters.set({});
    this.sort.set({ field: null, order: null });
    this.selected.set(null);
    this.checked.set([]);
    this.selection$.next([]);
    this.refresh$.next();
  }

  // ---- локальная обработка ----
  private filterRows(data: T[]): T[] {
    const active = this.visibleColumns().filter((c) => c.filter && !isEmpty(this.filters()[c.field]));
    if (!active.length) return data;
    return data.filter((row) => active.every((col) => this.matchFilter(row, col)));
  }

  private matchFilter(row: T, col: TableColumn<T>): boolean {
    const v = this.value(row, col);
    const f = this.filters()[col.field];
    switch (col.filter) {
      case 'select':
        return v === f;
      case 'date': {
        const d = toDate(v);
        if (!d) return false;
        const cfg = this.config().filters;
        if (cfg.dateRange && Array.isArray(f) && f.length) {
          const [from, to] = f as Date[];
          const day = (x: Date) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
          return day(d) >= day(from) && day(d) <= day(to ?? from);
        }
        return f instanceof Date && (toDate(f) ? this.sameDay(d, toDate(f)!) : false);
      }
      case 'number':
      case 'currency': {
        const n = Number(v);
        const target = Number(f);
        if (isNaN(n) || isNaN(target)) return false;
        const match = col.filterMatch ?? 'gte';
        return match === 'eq' ? n === target : match === 'lte' ? n <= target : n >= target;
      }
      default:
        return String(v ?? '').toLowerCase().includes(String(f).toLowerCase());
    }
  }

  private sameDay(a: Date, b: Date): boolean {
    return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
  }

  private sortRows(data: T[]): T[] {
    const { field, order } = this.sort();
    const col = this.columns().find((c) => c.field === field);
    if (!col || !order) return data;
    const locale = this.config().locale;
    const pick = (row: T) => (col.type === 'date' ? toDate(this.value(row, col))?.getTime() : this.value(row, col));
    return [...data].sort((a, b) => order * compare(pick(a), pick(b), locale));
  }
}

import * as i0 from '@angular/core';
import { InjectionToken, inject, signal, computed, Injectable, input, TemplateRef, Directive, ElementRef, DestroyRef, output, contentChildren, effect, untracked, afterNextRender, Component, makeEnvironmentProviders } from '@angular/core';
import { Subject, debounceTime } from 'rxjs';
import { NgTemplateOutlet } from '@angular/common';
import { outputFromObservable } from '@angular/core/rxjs-interop';
import * as i1 from '@angular/forms';
import { FormsModule } from '@angular/forms';
import { AutoComplete } from 'primeng/autocomplete';
import { Breadcrumb } from 'primeng/breadcrumb';
import { Button } from 'primeng/button';
import { Checkbox } from 'primeng/checkbox';
import { DatePicker } from 'primeng/datepicker';
import { Dialog } from 'primeng/dialog';
import { IconField } from 'primeng/iconfield';
import { InputIcon } from 'primeng/inputicon';
import { InputNumber } from 'primeng/inputnumber';
import { InputText } from 'primeng/inputtext';
import { Select } from 'primeng/select';
import * as i2 from 'primeng/table';
import { TableModule } from 'primeng/table';
import { Tooltip } from 'primeng/tooltip';
import { provideAnimationsAsync } from '@angular/platform-browser/animations/async';
import Aura from '@primeuix/themes/aura';
import { providePrimeNG } from 'primeng/config';

/** Классы по умолчанию. Любой слот можно заменить через `config.classes`. */
const DEFAULT_CLASSES = {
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
const DEFAULT_HEADER = {
    align: 'inherit',
    iconPosition: 'left',
    buttonPosition: 'right',
    groupLeafMinWidth: '120px',
};
const DEFAULT_FILTERS = {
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
const DEFAULT_CONFIG = {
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
const SIMPLE_TABLE_DEFAULTS = new InjectionToken('SIMPLE_TABLE_DEFAULTS', {
    providedIn: 'root',
    factory: () => DEFAULT_CONFIG,
});
const isPlain = (v) => typeof v === 'object' && v !== null && Object.getPrototypeOf(v) === Object.prototype;
/** Глубокое слияние: объекты сливаются, всё остальное заменяется */
function mergeConfig(base, patch) {
    if (!patch)
        return base;
    const out = { ...base };
    for (const [key, value] of Object.entries(patch)) {
        if (value === undefined)
            continue;
        const current = base[key];
        out[key] = isPlain(value) && isPlain(current) ? mergeConfig(current, value) : value;
    }
    return out;
}

function getPath(row, path) {
    return path.split('.').reduce((acc, key) => (acc == null ? acc : acc[key]), row);
}
/** Понимает Date, 'dd-mm-yyyy', 'yyyy-mm-dd' (как локальную дату) и любой ISO */
function toDate(value) {
    if (value instanceof Date)
        return value;
    if (typeof value !== 'string' || !value)
        return null;
    let m = /^(\d{2})-(\d{2})-(\d{4})$/.exec(value);
    if (m)
        return new Date(+m[3], +m[2] - 1, +m[1]);
    m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
    if (m)
        return new Date(+m[1], +m[2] - 1, +m[3]);
    const d = new Date(value);
    return isNaN(d.getTime()) ? null : d;
}
function sameDay(a, b) {
    return a.toDateString() === b.toDateString();
}
function compare(a, b, locale) {
    if (a == null || b == null)
        return a == null ? (b == null ? 0 : -1) : 1;
    if (typeof a === 'string' && typeof b === 'string')
        return a.localeCompare(b, locale, { numeric: true });
    return a < b ? -1 : a > b ? 1 : 0;
}
function isEmpty(v) {
    return v === null || v === undefined || (typeof v === 'string' && v.trim() === '');
}

const ALIGN$1 = { left: 'text-left', center: 'text-center', right: 'text-right' };
const JUSTIFY = { left: 'justify-start', center: 'justify-center', right: 'justify-end' };
/**
 * Всё состояние и логика таблицы живут здесь. Сервис создаётся на КАЖДЫЙ компонент
 * (providers: [SimpleTableService]), поэтому несколько таблиц на странице не мешают друг другу.
 *
 * Получить его снаружи:
 *   table = viewChild.required(SimpleTable);
 *   this.table().service.configure({ modules: { checkbox: true } });
 *   this.table().service.columns.set([...]);
 */
class SimpleTableService {
    defaults = inject(SIMPLE_TABLE_DEFAULTS);
    // ---- состояние (всё — сигналы, можно читать и менять снаружи) ----
    config = signal(this.defaults, ...(ngDevMode ? [{ debugName: "config" }] : []));
    columns = signal([], ...(ngDevMode ? [{ debugName: "columns" }] : []));
    /** Верхний уровень многоуровневой шапки; колонки, не вошедшие в группы, рисуются до них */
    headerGroups = signal([], ...(ngDevMode ? [{ debugName: "headerGroups" }] : []));
    buttons = signal([], ...(ngDevMode ? [{ debugName: "buttons" }] : []));
    data = signal([], ...(ngDevMode ? [{ debugName: "data" }] : []));
    filters = signal({}, ...(ngDevMode ? [{ debugName: "filters" }] : []));
    sort = signal({ field: null, order: null }, ...(ngDevMode ? [{ debugName: "sort" }] : []));
    selected = signal(null, ...(ngDevMode ? [{ debugName: "selected" }] : []));
    checked = signal([], ...(ngDevMode ? [{ debugName: "checked" }] : []));
    /** Свёрнута ли строка фильтров; первоначально — из `config.filters.collapsed` */
    filtersCollapsed = signal(false, ...(ngDevMode ? [{ debugName: "filtersCollapsed" }] : []));
    // ---- события (компонент превращает их в @Output) ----
    sort$ = new Subject();
    filter$ = new Subject();
    refresh$ = new Subject();
    selection$ = new Subject();
    headerButton$ = new Subject();
    // ---- производные значения ----
    visibleColumns = computed(() => this.columns().filter((c) => !c.hidden), ...(ngDevMode ? [{ debugName: "visibleColumns" }] : []));
    /**
     * Дерево групп шапки: явный `headerGroups`, либо — если он пуст — автоматически
     * собранный из `column.groupHeader` (плоский уровень).
     */
    groupTree = computed(() => {
        const explicit = this.headerGroups();
        if (explicit.length)
            return explicit;
        const map = new Map();
        for (const col of this.columns()) {
            const key = col.groupHeader;
            if (!key)
                continue;
            let g = map.get(key);
            if (!g)
                map.set(key, (g = { header: key, key, columns: [] }));
            g.columns.push(col.field);
        }
        return [...map.values()];
    }, ...(ngDevMode ? [{ debugName: "groupTree" }] : []));
    /** Колонки в порядке отрисовки: сначала не сгруппированные, затем обход дерева групп */
    orderedColumns = computed(() => {
        const byField = new Map(this.visibleColumns().map((c) => [c.field, c]));
        const used = new Set();
        const out = [];
        const collect = (fields) => {
            for (const f of fields ?? []) {
                const col = byField.get(f);
                if (col && !used.has(f)) {
                    used.add(f);
                    out.push(col);
                }
            }
        };
        const walk = (groups) => {
            for (const g of groups) {
                collect(g.columns);
                walk(g.groups ?? []);
            }
        };
        // не сгруппированные — в исходном порядке и первыми
        const grouped = new Set();
        const mark = (groups) => {
            for (const g of groups) {
                (g.columns ?? []).forEach((f) => grouped.add(f));
                mark(g.groups ?? []);
            }
        };
        mark(this.groupTree());
        this.visibleColumns().forEach((c) => !grouped.has(c.field) && (used.add(c.field), out.push(c)));
        walk(this.groupTree());
        return out;
    }, ...(ngDevMode ? [{ debugName: "orderedColumns" }] : []));
    /** Строки многоуровневой шапки (посчитанные colspan/rowspan) */
    headerRows = computed(() => {
        const cfg = this.config();
        const levels = this.groupDepth(this.groupTree());
        // Строка листьев есть всегда, поэтому строк на одну больше, чем уровней групп
        const depth = levels + 1;
        if (!levels) {
            return [{ index: 0, cells: this.flatHeaderCells(1) }];
        }
        const rows = Array.from({ length: depth }, () => []);
        const push = (cell) => (rows[cell.level] ??= []).push(cell);
        const leafCount = (g) => (g.columns ?? []).filter((f) => this.isFieldVisible(f)).length + (g.groups ?? []).reduce((n, s) => n + leafCount(s), 0);
        const byField = new Map(this.visibleColumns().map((c) => [c.field, c]));
        const walk = (groups, level) => {
            for (const g of groups) {
                if (!leafCount(g))
                    continue;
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
                    alignClass: g.align ? ALIGN$1[g.align] : '',
                    layoutClass: this.cellLayout(g.align ?? 'center'),
                    buttons: g.buttons ?? [],
                    group: g,
                });
                // свои колонки — сразу под группой и на всю оставшуюся высоту; порядок тот же, что в `orderedColumns`
                const ownRowspan = depth - level - 1;
                (g.columns ?? []).forEach((f) => {
                    const col = byField.get(f);
                    if (col)
                        push(this.columnCell(col, level + 1, ownRowspan));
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
    }, ...(ngDevMode ? [{ debugName: "headerRows" }] : []));
    /** Одна строка шапки без групп: чекбокс + все колонки */
    flatHeaderCells(rowspan) {
        const cfg = this.config();
        const checkbox = {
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
    filterCheckboxCell = Object.freeze({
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
    isGroupedHeader = computed(() => this.groupDepth(this.groupTree()) > 0, ...(ngDevMode ? [{ debugName: "isGroupedHeader" }] : []));
    rows = computed(() => {
        const { mode, modules } = this.config();
        const data = this.data();
        if (mode === 'remote')
            return data;
        return modules.sorting ? this.sortRows(modules.filters ? this.filterRows(data) : data) : modules.filters ? this.filterRows(data) : data;
    }, ...(ngDevMode ? [{ debugName: "rows" }] : []));
    /** Что считается выбранным: отмеченные чекбоксами, иначе кликнутая строка */
    selection = computed(() => {
        if (this.checked().length)
            return this.checked();
        const s = this.selected();
        return s ? [s] : [];
    }, ...(ngDevMode ? [{ debugName: "selection" }] : []));
    allChecked = computed(() => this.rows().length > 0 && this.rows().every((r) => this.isChecked(r)), ...(ngDevMode ? [{ debugName: "allChecked" }] : []));
    // ---- конфигурация ----
    configure(patch) {
        this.config.update((c) => mergeConfig(c, patch));
    }
    cls(slot, extra) {
        return [this.config().classes[slot] ?? DEFAULT_CLASSES[slot], extra].filter(Boolean).join(' ');
    }
    // ---- данные ----
    setData(data) {
        this.data.set(data);
        // Выбор переживает догрузку данных, но отбрасывает строки, которых больше нет
        const keys = new Set(data.map((r) => this.key(r)));
        this.checked.update((list) => list.filter((r) => keys.has(this.key(r))));
        const sel = this.selected();
        if (sel && !keys.has(this.key(sel)))
            this.selected.set(null);
    }
    key(row) {
        return getPath(row, this.config().dataKey);
    }
    // ---- значения ячеек ----
    value(row, col) {
        return getPath(row, col.field);
    }
    text(row, col) {
        const v = this.value(row, col);
        if (col.format)
            return col.format(v, row);
        if (isEmpty(v))
            return '';
        const locale = this.config().locale;
        if (col.type === 'date')
            return toDate(v)?.toLocaleDateString(locale, { day: '2-digit', month: '2-digit', year: 'numeric' }) ?? '';
        if (col.type === 'number')
            return new Intl.NumberFormat(locale).format(Number(v));
        if (col.type === 'currency')
            return new Intl.NumberFormat(locale, { style: 'currency', currency: col.currency ?? this.config().filters.currency }).format(Number(v));
        return String(v);
    }
    isLong(text) {
        return text.length > this.config().truncateAt;
    }
    short(text) {
        return this.isLong(text) ? text.slice(0, this.config().truncateAt) + '…' : text;
    }
    isTrue(row, col) {
        return this.value(row, col) === (col.trueValue ?? true);
    }
    // ---- заголовки ----
    isFieldVisible(field) {
        return this.visibleColumns().some((c) => c.field === field);
    }
    isFieldGrouped(field) {
        let found = false;
        const walk = (groups) => {
            for (const g of groups) {
                if ((g.columns ?? []).includes(field))
                    found = true;
                walk(g.groups ?? []);
            }
        };
        walk(this.groupTree());
        return found;
    }
    groupDepth(groups) {
        if (!groups.length)
            return 0;
        return 1 + Math.max(0, ...groups.map((g) => this.groupDepth(g.groups ?? [])));
    }
    /** Класс контейнера содержимого `<th>`: иконка, текст и кнопки в одну строку */
    cellLayout(align) {
        return `flex items-center gap-1.5 ${JUSTIFY[align]}`;
    }
    columnCell(col, level, rowspan) {
        const cfg = this.config();
        const align = col.headerAlign ?? (cfg.header.align === 'inherit' ? (col.align ?? 'left') : cfg.header.align);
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
            alignClass: ALIGN$1[align],
            layoutClass: this.cellLayout(align),
            buttons: col.headerButtons ?? [],
            col,
        };
    }
    /** Класс `<th>` ячейки шапки: колонки, группы и чекбокса */
    thClass(cell) {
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
    leafWidth(col) {
        return col.width ?? (this.isGroupedHeader() ? this.config().header.groupLeafMinWidth : null);
    }
    /** Кнопки заголовка в указанной позиции (по умолчанию — `config.header.buttonPosition`) */
    buttonsAt(cell, position) {
        const def = this.config().header.buttonPosition;
        return cell.buttons.filter((b) => (b.position ?? def) === position);
    }
    runHeaderButton(cell, button, event) {
        event?.stopPropagation();
        const ctx = { column: cell.col, group: cell.group };
        if (!button.disabled)
            button.command(ctx);
        this.headerButton$.next(ctx);
    }
    isHeaderButtonLoading(button) {
        return typeof button.loading === 'function' ? button.loading() : !!button.loading;
    }
    // ---- строка фильтров ----
    /** Состояние сворачивания инициализируется один раз из конфига */
    initFiltersCollapsed() {
        this.filtersCollapsed.set(this.config().filters.collapsed);
    }
    toggleFilters() {
        this.filtersCollapsed.update((v) => !v);
    }
    /** Кнопка сворачивания показывается только когда есть что сворачивать */
    filtersToggleVisible() {
        const cfg = this.config();
        return cfg.modules.filters && cfg.filters.togglePosition !== 'none' && this.visibleColumns().some((c) => !!c.filter);
    }
    /** Есть ли колонки с фильтрами — нужно ли рисовать строку фильтров */
    showFiltersRow = computed(() => {
        const cfg = this.config();
        return cfg.modules.filters && !this.filtersCollapsed() && this.visibleColumns().some((c) => !!c.filter);
    }, ...(ngDevMode ? [{ debugName: "showFiltersRow" }] : []));
    /**
     * Куда рисовать чекбокс «Выбрать все». В строку фильтров — только когда она
     * реально видима; при `checkAllPosition: 'filters'` и свёрнутых фильтрах чекбокс
     * остаётся в шапке, чтобы «выбрать все» не исчезал вместе со строкой.
     */
    checkAllInFilters = computed(() => {
        const cfg = this.config();
        return cfg.modules.checkbox && cfg.filters.checkAllPosition === 'filters' && this.showFiltersRow();
    }, ...(ngDevMode ? [{ debugName: "checkAllInFilters" }] : []));
    /** Подсказки autocomplete: локальный отбор из `col.options` */
    suggest(col, query) {
        const q = (query ?? '').trim().toLowerCase();
        const opts = col.options ?? [];
        return q ? opts.filter((o) => String(o.label).toLowerCase().includes(q)) : opts;
    }
    // ---- сортировка: asc → desc → сброс ----
    toggleSort(col) {
        const { modules } = this.config();
        if (!modules.sorting || !col.sortable)
            return;
        const { field, order } = this.sort();
        const next = field !== col.field ? 1 : order === 1 ? -1 : null;
        const state = { field: next ? col.field : null, order: next };
        this.sort.set(state);
        this.sort$.next(state);
    }
    ariaSort(col) {
        const { field, order } = this.sort();
        if (field !== col.field)
            return 'none';
        return order === 1 ? 'ascending' : 'descending';
    }
    sortIcon(col) {
        const icons = this.config().icons;
        const s = this.ariaSort(col);
        return s === 'ascending' ? icons.sortAsc : s === 'descending' ? icons.sortDesc : icons.sortNone;
    }
    // ---- фильтры ----
    setFilter(field, value) {
        this.filters.update((f) => {
            const next = { ...f };
            if (isEmpty(value) || (Array.isArray(value) && !value.length))
                delete next[field];
            else
                next[field] = value;
            return next;
        });
        this.filter$.next(this.filters());
    }
    /** Для числовых фильтров: пустое значение поля ≠ 0 */
    filterValue(field) {
        return this.filters()[field] ?? null;
    }
    /**Placeholder поля фильтра: у колонки приоритет над конфигом */
    filterPlaceholder(col) {
        const f = this.config().filters;
        if (col.filterPlaceholder)
            return col.filterPlaceholder;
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
    isChecked(row) {
        const k = this.key(row);
        return this.checked().some((r) => this.key(r) === k);
    }
    /** Клик по строке: выбрать / снять выбор. Сбрасывает чекбоксы. */
    select(row) {
        if (!this.config().modules.rowSelect)
            return;
        const same = this.selected() !== null && this.key(this.selected()) === this.key(row);
        this.checked.set([]);
        this.selected.set(same ? null : row);
        this.selection$.next(this.selection());
    }
    check(row, on) {
        this.selected.set(null);
        this.checked.update((list) => (on ? [...list, row] : list.filter((r) => this.key(r) !== this.key(row))));
        this.selection$.next(this.selection());
    }
    checkAll(on) {
        this.selected.set(null);
        this.checked.set(on ? [...this.rows()] : []);
        this.selection$.next(this.selection());
    }
    rowClass(row) {
        const checked = this.isChecked(row);
        const sel = this.selected();
        const active = !checked && sel !== null && this.key(sel) === this.key(row);
        return [this.cls('row'), checked && this.cls('rowChecked'), active && this.cls('rowActive'), this.config().rowClass?.(row)]
            .filter(Boolean)
            .join(' ');
    }
    // ---- кнопки ----
    isButtonDisabled(b) {
        const n = this.selection().length;
        const need = b.requires ?? 'one';
        if (need === 'one' && n !== 1)
            return true;
        if (need === 'any' && n < 1)
            return true;
        return typeof b.disabled === 'function' ? b.disabled(this.selection()) : !!b.disabled;
    }
    isButtonLoading(b) {
        return typeof b.loading === 'function' ? b.loading() : !!b.loading;
    }
    runButton(b) {
        b.command(this.selection());
    }
    // ---- сброс ----
    refresh() {
        this.filters.set({});
        this.sort.set({ field: null, order: null });
        this.selected.set(null);
        this.checked.set([]);
        this.selection$.next([]);
        this.refresh$.next();
    }
    // ---- локальная обработка ----
    filterRows(data) {
        const active = this.visibleColumns().filter((c) => c.filter && !isEmpty(this.filters()[c.field]));
        if (!active.length)
            return data;
        return data.filter((row) => active.every((col) => this.matchFilter(row, col)));
    }
    matchFilter(row, col) {
        const v = this.value(row, col);
        const f = this.filters()[col.field];
        switch (col.filter) {
            case 'select':
                return v === f;
            case 'date': {
                const d = toDate(v);
                if (!d)
                    return false;
                const cfg = this.config().filters;
                if (cfg.dateRange && Array.isArray(f) && f.length) {
                    const [from, to] = f;
                    const day = (x) => new Date(x.getFullYear(), x.getMonth(), x.getDate()).getTime();
                    return day(d) >= day(from) && day(d) <= day(to ?? from);
                }
                return f instanceof Date && (toDate(f) ? this.sameDay(d, toDate(f)) : false);
            }
            case 'number':
            case 'currency': {
                const n = Number(v);
                const target = Number(f);
                if (isNaN(n) || isNaN(target))
                    return false;
                const match = col.filterMatch ?? 'gte';
                return match === 'eq' ? n === target : match === 'lte' ? n <= target : n >= target;
            }
            default:
                return String(v ?? '').toLowerCase().includes(String(f).toLowerCase());
        }
    }
    sameDay(a, b) {
        return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
    }
    sortRows(data) {
        const { field, order } = this.sort();
        const col = this.columns().find((c) => c.field === field);
        if (!col || !order)
            return data;
        const locale = this.config().locale;
        const pick = (row) => (col.type === 'date' ? toDate(this.value(row, col))?.getTime() : this.value(row, col));
        return [...data].sort((a, b) => order * compare(pick(a), pick(b), locale));
    }
    static ɵfac = i0.ɵɵngDeclareFactory({ minVersion: "12.0.0", version: "20.3.35", ngImport: i0, type: SimpleTableService, deps: [], target: i0.ɵɵFactoryTarget.Injectable });
    static ɵprov = i0.ɵɵngDeclareInjectable({ minVersion: "12.0.0", version: "20.3.35", ngImport: i0, type: SimpleTableService });
}
i0.ɵɵngDeclareClassMetadata({ minVersion: "12.0.0", version: "20.3.35", ngImport: i0, type: SimpleTableService, decorators: [{
            type: Injectable
        }] });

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
class StCellDirective {
    name = input.required(...(ngDevMode ? [{ debugName: "name", alias: 'stCell' }] : [{ alias: 'stCell' }]));
    tpl = inject(TemplateRef);
    static ɵfac = i0.ɵɵngDeclareFactory({ minVersion: "12.0.0", version: "20.3.35", ngImport: i0, type: StCellDirective, deps: [], target: i0.ɵɵFactoryTarget.Directive });
    static ɵdir = i0.ɵɵngDeclareDirective({ minVersion: "17.1.0", version: "20.3.35", type: StCellDirective, isStandalone: true, selector: "ng-template[stCell]", inputs: { name: { classPropertyName: "name", publicName: "stCell", isSignal: true, isRequired: true, transformFunction: null } }, ngImport: i0 });
}
i0.ɵɵngDeclareClassMetadata({ minVersion: "12.0.0", version: "20.3.35", ngImport: i0, type: StCellDirective, decorators: [{
            type: Directive,
            args: [{ selector: 'ng-template[stCell]' }]
        }], propDecorators: { name: [{ type: i0.Input, args: [{ isSignal: true, alias: "stCell", required: true }] }] } });
/**
 * Свой заголовок колонки:
 *   <ng-template stHeader="status" let-col>...</ng-template>
 */
class StHeaderDirective {
    name = input.required(...(ngDevMode ? [{ debugName: "name", alias: 'stHeader' }] : [{ alias: 'stHeader' }]));
    tpl = inject(TemplateRef);
    static ɵfac = i0.ɵɵngDeclareFactory({ minVersion: "12.0.0", version: "20.3.35", ngImport: i0, type: StHeaderDirective, deps: [], target: i0.ɵɵFactoryTarget.Directive });
    static ɵdir = i0.ɵɵngDeclareDirective({ minVersion: "17.1.0", version: "20.3.35", type: StHeaderDirective, isStandalone: true, selector: "ng-template[stHeader]", inputs: { name: { classPropertyName: "name", publicName: "stHeader", isSignal: true, isRequired: true, transformFunction: null } }, ngImport: i0 });
}
i0.ɵɵngDeclareClassMetadata({ minVersion: "12.0.0", version: "20.3.35", ngImport: i0, type: StHeaderDirective, decorators: [{
            type: Directive,
            args: [{ selector: 'ng-template[stHeader]' }]
        }], propDecorators: { name: [{ type: i0.Input, args: [{ isSignal: true, alias: "stHeader", required: true }] }] } });

const ALIGN = { left: 'text-left', center: 'text-center', right: 'text-right' };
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
class SimpleTable {
    /** Состояние и методы таблицы. Через него можно настраивать таблицу из кода. */
    service = inject(SimpleTableService);
    defaults = inject(SIMPLE_TABLE_DEFAULTS);
    host = inject(ElementRef);
    destroyRef = inject(DestroyRef);
    // ---- входы ----
    tableData = input([], ...(ngDevMode ? [{ debugName: "tableData" }] : []));
    tableColumns = input([], ...(ngDevMode ? [{ debugName: "tableColumns" }] : []));
    /** Верхний уровень многоуровневой шапки */
    headerGroups = input([], ...(ngDevMode ? [{ debugName: "headerGroups" }] : []));
    tableButtons = input([], ...(ngDevMode ? [{ debugName: "tableButtons" }] : []));
    tableConfig = input({}, ...(ngDevMode ? [{ debugName: "tableConfig" }] : []));
    breadcrumb = input([], ...(ngDevMode ? [{ debugName: "breadcrumb" }] : []));
    isTableLoading = input(false, ...(ngDevMode ? [{ debugName: "isTableLoading" }] : []));
    /** Для infiniteScroll: false — больше данных нет, события не шлём */
    hasMore = input(true, ...(ngDevMode ? [{ debugName: "hasMore" }] : []));
    // ---- выходы ----
    scrollTable = output();
    sortTable = outputFromObservable(this.service.sort$);
    filterTable = outputFromObservable(this.service.filter$.pipe(debounceTime(300)));
    refreshTable = outputFromObservable(this.service.refresh$);
    selectRowChange = outputFromObservable(this.service.selection$);
    headerButtonTable = outputFromObservable(this.service.headerButton$);
    // ---- шаблоны пользователя ----
    cellTpls = contentChildren(StCellDirective, ...(ngDevMode ? [{ debugName: "cellTpls" }] : []));
    headerTpls = contentChildren(StHeaderDirective, ...(ngDevMode ? [{ debugName: "headerTpls" }] : []));
    cellMap = computed(() => new Map(this.cellTpls().map((t) => [t.name(), t.tpl])), ...(ngDevMode ? [{ debugName: "cellMap" }] : []));
    headerMap = computed(() => new Map(this.headerTpls().map((t) => [t.name(), t.tpl])), ...(ngDevMode ? [{ debugName: "headerMap" }] : []));
    // ---- производные значения для шаблона ----
    cfg = this.service.config;
    m = computed(() => this.cfg().modules, ...(ngDevMode ? [{ debugName: "m" }] : []));
    rootClass = computed(() => this.service.cls('root', `st-size-${this.cfg().size} st-theme-${this.cfg().theme}`), ...(ngDevMode ? [{ debugName: "rootClass" }] : []));
    height = computed(() => {
        const h = this.cfg().height;
        return typeof h === 'number' ? `${h}px` : h;
    }, ...(ngDevMode ? [{ debugName: "height" }] : []));
    pSize = computed(() => (this.cfg().size === 'small' ? 'small' : this.cfg().size === 'large' ? 'large' : undefined), ...(ngDevMode ? [{ debugName: "pSize" }] : []));
    colspan = computed(() => this.service.visibleColumns().length + (this.m().checkbox ? 1 : 0), ...(ngDevMode ? [{ debugName: "colspan" }] : []));
    leftButtons = computed(() => this.service.buttons().filter((b) => b.position !== 'right'), ...(ngDevMode ? [{ debugName: "leftButtons" }] : []));
    rightButtons = computed(() => this.service.buttons().filter((b) => b.position === 'right'), ...(ngDevMode ? [{ debugName: "rightButtons" }] : []));
    infoOpen = signal(false, ...(ngDevMode ? [{ debugName: "infoOpen" }] : []));
    infoText = signal('', ...(ngDevMode ? [{ debugName: "infoText" }] : []));
    /** Подсказки autocomplete последнего запросившего фильтра */
    suggestState = signal({ field: '', items: [] }, ...(ngDevMode ? [{ debugName: "suggestState" }] : []));
    constructor() {
        // Входы → сервис
        effect(() => this.service.config.set(mergeConfig(this.defaults, this.tableConfig())));
        effect(() => this.service.columns.set(this.tableColumns()));
        effect(() => this.service.headerGroups.set(this.headerGroups()));
        effect(() => this.service.buttons.set(this.tableButtons()));
        effect(() => {
            const data = this.tableData();
            untracked(() => this.service.setData(data));
        });
        // Сворачивание фильтров берётся из конфига один раз, чтобы переключение не сбрасывалось
        effect(() => {
            const collapsed = this.cfg().filters.collapsed;
            untracked(() => this.service.filtersCollapsed.set(collapsed));
        }, { allowSignalWrites: true });
        // Скролл внутри p-table не всплывает, поэтому слушаем в фазе capture
        afterNextRender(() => {
            const el = this.host.nativeElement;
            el.addEventListener('scroll', this.onScroll, true);
            this.destroyRef.onDestroy(() => el.removeEventListener('scroll', this.onScroll, true));
            // Высота шапки → --st-head-h: маска загрузки (CSS) закрывает только tbody
            const thead = el.querySelector('thead');
            if (thead && typeof ResizeObserver !== 'undefined') {
                const ro = new ResizeObserver(() => el.style.setProperty('--st-head-h', `${thead.offsetHeight}px`));
                ro.observe(thead);
                this.destroyRef.onDestroy(() => ro.disconnect());
            }
        });
    }
    onScroll = (e) => {
        if (!this.m().infiniteScroll || this.isTableLoading() || !this.hasMore())
            return;
        const el = e.target;
        if (el.scrollHeight - el.scrollTop - el.clientHeight <= this.cfg().scrollThreshold)
            this.scrollTable.emit();
    };
    cellTpl(field) {
        return this.cellMap().get(field);
    }
    headerTpl(field) {
        return this.headerMap().get(field);
    }
    align(col) {
        return col.align ? ALIGN[col.align] : '';
    }
    /** Подсказки autocomplete: только для того фильтра, который их запросил */
    suggestions(col) {
        const s = this.suggestState();
        return s.field === col.field ? s.items : (col.options ?? []);
    }
    /** Локальный autocomplete: отбор из `col.options` по подстроке */
    onSuggest(col, query) {
        this.suggestState.set({ field: col.field, items: this.service.suggest(col, query) });
    }
    openInfo(text) {
        this.infoText.set(text);
        this.infoOpen.set(true);
    }
    static ɵfac = i0.ɵɵngDeclareFactory({ minVersion: "12.0.0", version: "20.3.35", ngImport: i0, type: SimpleTable, deps: [], target: i0.ɵɵFactoryTarget.Component });
    static ɵcmp = i0.ɵɵngDeclareComponent({ minVersion: "17.0.0", version: "20.3.35", type: SimpleTable, isStandalone: true, selector: "lib-simple-table", inputs: { tableData: { classPropertyName: "tableData", publicName: "tableData", isSignal: true, isRequired: false, transformFunction: null }, tableColumns: { classPropertyName: "tableColumns", publicName: "tableColumns", isSignal: true, isRequired: false, transformFunction: null }, headerGroups: { classPropertyName: "headerGroups", publicName: "headerGroups", isSignal: true, isRequired: false, transformFunction: null }, tableButtons: { classPropertyName: "tableButtons", publicName: "tableButtons", isSignal: true, isRequired: false, transformFunction: null }, tableConfig: { classPropertyName: "tableConfig", publicName: "tableConfig", isSignal: true, isRequired: false, transformFunction: null }, breadcrumb: { classPropertyName: "breadcrumb", publicName: "breadcrumb", isSignal: true, isRequired: false, transformFunction: null }, isTableLoading: { classPropertyName: "isTableLoading", publicName: "isTableLoading", isSignal: true, isRequired: false, transformFunction: null }, hasMore: { classPropertyName: "hasMore", publicName: "hasMore", isSignal: true, isRequired: false, transformFunction: null } }, outputs: { scrollTable: "scrollTable", sortTable: "sortTable", filterTable: "filterTable", refreshTable: "refreshTable", selectRowChange: "selectRowChange", headerButtonTable: "headerButtonTable" }, host: { attributes: { "data-testid": "st-root" }, properties: { "class": "rootClass()", "attr.aria-busy": "isTableLoading()" } }, providers: [SimpleTableService], queries: [{ propertyName: "cellTpls", predicate: StCellDirective, isSignal: true }, { propertyName: "headerTpls", predicate: StHeaderDirective, isSignal: true }], ngImport: i0, template: "<!-- \u041A\u043D\u043E\u043F\u043A\u0430 \u0442\u0443\u043B\u0431\u0430\u0440\u0430 -->\n<ng-template #btn let-b>\n  <p-button\n    [attr.data-testid]=\"'st-btn-' + b.key\"\n    [label]=\"b.label\"\n    [icon]=\"b.icon\"\n    [title]=\"b.title ?? b.label ?? ''\"\n    [disabled]=\"service.isButtonDisabled(b)\"\n    [loading]=\"service.isButtonLoading(b)\"\n    (onClick)=\"service.runButton(b)\"\n  />\n</ng-template>\n\n<!-- \u041A\u043D\u043E\u043F\u043A\u0430 \u0441\u0432\u043E\u0440\u0430\u0447\u0438\u0432\u0430\u043D\u0438\u044F \u0441\u0442\u0440\u043E\u043A\u0438 \u0444\u0438\u043B\u044C\u0442\u0440\u043E\u0432 -->\n<ng-template #filtersToggle>\n  @if (service.filtersToggleVisible()) {\n    <p-button\n      data-testid=\"st-filters-toggle\"\n      [class]=\"service.cls('filtersToggle')\"\n      size=\"small\"\n      [severity]=\"'secondary'\"\n      [variant]=\"'text'\"\n      [icon]=\"service.filtersCollapsed() ? cfg().icons.filtersExpand : cfg().icons.filtersCollapse\"\n      [label]=\"cfg().labels.all\"\n      [attr.aria-expanded]=\"!service.filtersCollapsed()\"\n      (onClick)=\"service.toggleFilters()\"\n    />\n  }\n</ng-template>\n\n<!-- \u0418\u043A\u043E\u043D\u043A\u0430 + \u0442\u0435\u043A\u0441\u0442 + \u043A\u043D\u043E\u043F\u043A\u0438 \u0432\u043D\u0443\u0442\u0440\u0438 <th> -->\n<ng-template #thContent let-cell>\n  <div [class]=\"cell.layoutClass\">\n    @if (service.buttonsAt(cell, 'left').length) {\n      <span [class]=\"service.cls('thButtons')\">\n        @for (b of service.buttonsAt(cell, 'left'); track b.key) {\n          <ng-container *ngTemplateOutlet=\"headerBtn; context: { $implicit: b, cell: cell }\" />\n        }\n      </span>\n    }\n    @if (cell.icon && cell.iconPosition === 'left') {\n      <i [class]=\"service.cls('thIcon', cell.icon)\"></i>\n    }\n    @let tpl = headerTpl(cell.key);\n    @if (tpl) {\n      <ng-container *ngTemplateOutlet=\"tpl; context: { $implicit: cell.col ?? cell.group, col: cell.col, cell: cell }\" />\n    } @else {\n      <span>{{ cell.text }}</span>\n    }\n    @if (cell.icon && cell.iconPosition === 'right') {\n      <i [class]=\"service.cls('thIcon', cell.icon)\"></i>\n    }\n    <!-- \u041C\u043E\u0434\u0443\u043B\u044C: sorting (\u0442\u043E\u043B\u044C\u043A\u043E \u043A\u043E\u043B\u043E\u043D\u043A\u0438-\u043B\u0438\u0441\u0442\u044B) -->\n    @if (cell.col?.sortable && m().sorting) {\n      <i [class]=\"service.sortIcon(cell.col)\" class=\"st-sort-icon ml-1\" [class.st-sort-icon-active]=\"service.ariaSort(cell.col!) !== 'none'\"></i>\n    }\n    @if (service.buttonsAt(cell, 'right').length) {\n      <span [class]=\"service.cls('thButtons')\">\n        @for (b of service.buttonsAt(cell, 'right'); track b.key) {\n          <ng-container *ngTemplateOutlet=\"headerBtn; context: { $implicit: b, cell: cell }\" />\n        }\n      </span>\n    }\n  </div>\n</ng-template>\n\n<!-- \u041A\u043D\u043E\u043F\u043A\u0430 \u0430\u043A\u0442\u0438\u0432\u043D\u043E\u0441\u0442\u0438 \u0432 \u0437\u0430\u0433\u043E\u043B\u043E\u0432\u043A\u0435 -->\n<ng-template #headerBtn let-b let-cell=\"cell\">\n  <p-button\n    [attr.data-testid]=\"'st-th-btn-' + b.key\"\n    [severity]=\"'secondary'\"\n    [rounded]=\"true\"\n    [text]=\"!b.label\"\n    size=\"small\"\n    [label]=\"b.label\"\n    [icon]=\"b.icon\"\n    [title]=\"b.title ?? b.label ?? ''\"\n    [disabled]=\"!!b.disabled\"\n    [loading]=\"service.isHeaderButtonLoading(b)\"\n    (onClick)=\"service.runHeaderButton(cell, b, $event)\"\n  />\n</ng-template>\n\n<!-- \u041C\u043E\u0434\u0443\u043B\u044C: toolbar -->\n@if (m().toolbar) {\n  <div [class]=\"service.cls('toolbar')\">\n    @if (m().refresh) {\n      <p-button data-testid=\"st-refresh\" icon=\"pi pi-refresh\" [label]=\"cfg().labels.refresh\" (onClick)=\"service.refresh()\" />\n    }\n    @for (b of leftButtons(); track b.key) {\n      <ng-container *ngTemplateOutlet=\"btn; context: { $implicit: b }\" />\n    }\n    @if (breadcrumb().length) {\n      <p-breadcrumb [model]=\"breadcrumb()\" />\n    }\n    <ng-content select=\"[stToolbar]\" />\n    <div [class]=\"service.cls('toolbarEnd')\">\n      @if (cfg().filters.togglePosition === 'toolbar') {\n        <ng-container *ngTemplateOutlet=\"filtersToggle\" />\n      }\n      @for (b of rightButtons(); track b.key) {\n        <ng-container *ngTemplateOutlet=\"btn; context: { $implicit: b }\" />\n      }\n    </div>\n  </div>\n}\n\n@if (cfg().filters.togglePosition === 'top') {\n  <div class=\"flex justify-end px-3\">\n    <ng-container *ngTemplateOutlet=\"filtersToggle\" />\n  </div>\n}\n\n<p-table\n  [value]=\"service.rows()\"\n  [columns]=\"service.orderedColumns()\"\n  [dataKey]=\"cfg().dataKey\"\n  [loading]=\"isTableLoading()\"\n  [scrollable]=\"true\"\n  [scrollHeight]=\"height()\"\n  [size]=\"pSize()\"\n  [showGridlines]=\"cfg().gridlines\"\n  [stripedRows]=\"cfg().striped\"\n>\n  <!-- ===== \u0428\u0430\u043F\u043A\u0430: \u043C\u043D\u043E\u0433\u043E\u0443\u0440\u043E\u0432\u043D\u0435\u0432\u0430\u044F, \u0441\u0442\u0440\u043E\u043A\u0438 \u0441\u0447\u0438\u0442\u0430\u0435\u0442 \u0441\u0435\u0440\u0432\u0438\u0441 ===== -->\n  <ng-template #header>\n    @for (row of service.headerRows(); track row.index) {\n      <tr>\n        @for (cell of row.cells; track cell.key + '-' + cell.level) {\n          <th\n            [class]=\"service.thClass(cell)\"\n            [attr.colspan]=\"cell.colspan > 1 ? cell.colspan : null\"\n            [attr.rowspan]=\"cell.rowspan > 1 ? cell.rowspan : null\"\n            [attr.data-testid]=\"cell.kind === 'checkbox' ? 'st-th-checkbox' : 'st-th-' + cell.key\"\n            [attr.aria-sort]=\"cell.col?.sortable && m().sorting ? service.ariaSort(cell.col!) : null\"\n            [style.min-width]=\"cell.kind === 'column' ? service.leafWidth(cell.col!) : null\"\n            (click)=\"cell.col ? service.toggleSort(cell.col) : null\"\n          >\n            @if (cell.kind === 'checkbox') {\n              <!-- \u041C\u043E\u0434\u0443\u043B\u044C: checkbox. \u0415\u0441\u043B\u0438 \u00AB\u0432\u044B\u0431\u0440\u0430\u0442\u044C \u0432\u0441\u0435\u00BB \u043F\u0435\u0440\u0435\u043D\u0435\u0441\u0451\u043D \u0432 \u0441\u0442\u0440\u043E\u043A\u0443 \u0444\u0438\u043B\u044C\u0442\u0440\u043E\u0432 \u2014 \u0432 \u0448\u0430\u043F\u043A\u0435 \u043F\u0443\u0441\u0442\u043E -->\n              @if (!service.checkAllInFilters()) {\n                <p-checkbox\n                  data-testid=\"st-check-all\"\n                  [binary]=\"true\"\n                  [ngModel]=\"service.allChecked()\"\n                  (onChange)=\"service.checkAll($event.checked)\"\n                />\n              }\n            } @else {\n              <ng-container *ngTemplateOutlet=\"thContent; context: { $implicit: cell }\" />\n            }\n          </th>\n        }\n      </tr>\n    }\n\n    <!-- \u041C\u043E\u0434\u0443\u043B\u044C: filters -->\n    @if (service.showFiltersRow()) {\n      <tr data-testid=\"st-filters-row\">\n        @if (m().checkbox) {\n          <th [class]=\"service.cls('thCheckbox')\">\n            @if (service.checkAllInFilters()) {\n              <p-checkbox\n                data-testid=\"st-check-all\"\n                [binary]=\"true\"\n                [ngModel]=\"service.allChecked()\"\n                (onChange)=\"service.checkAll($event.checked)\"\n              />\n            }\n          </th>\n        }\n        @for (col of service.orderedColumns(); track col.field) {\n          <th [class]=\"service.cls('filterCell')\">\n            @switch (col.filter) {\n              @case ('text') {\n                <p-iconfield>\n                  <p-inputicon class=\"pi pi-search\" />\n                  <input\n                    pInputText\n                    type=\"text\"\n                    size=\"small\"\n                    [attr.data-testid]=\"'st-filter-' + col.field\"\n                    [attr.aria-label]=\"col.header ?? col.field\"\n                    [placeholder]=\"service.filterPlaceholder(col)\"\n                    [ngModel]=\"service.filters()[col.field] ?? ''\"\n                    (ngModelChange)=\"service.setFilter(col.field, $event)\"\n                  />\n                </p-iconfield>\n              }\n              @case ('autocomplete') {\n                <p-autoComplete\n                  appendTo=\"body\"\n                  optionLabel=\"label\"\n                  optionValue=\"value\"\n                  [attr.data-testid]=\"'st-filter-' + col.field\"\n                  [attr.aria-label]=\"col.header ?? col.field\"\n                  [suggestions]=\"suggestions(col)\"\n                  [placeholder]=\"service.filterPlaceholder(col)\"\n                  [minLength]=\"cfg().filters.autocompleteMinLength\"\n                  [delay]=\"cfg().filters.autocompleteDelay\"\n                  [typeahead]=\"false\"\n                  [forceSelection]=\"!cfg().filters.autocompleteAllowAny\"\n                  [showClear]=\"true\"\n                  [dropdown]=\"true\"\n                  (completeMethod)=\"onSuggest(col, $event.query)\"\n                  [ngModel]=\"service.filterValue(col.field)\"\n                  (ngModelChange)=\"service.setFilter(col.field, $event)\"\n                />\n              }\n              @case ('select') {\n                <p-select\n                  appendTo=\"body\"\n                  optionLabel=\"label\"\n                  optionValue=\"value\"\n                  [attr.data-testid]=\"'st-filter-' + col.field\"\n                  [attr.aria-label]=\"col.header ?? col.field\"\n                  [options]=\"col.options ?? []\"\n                  [placeholder]=\"col.filterPlaceholder ?? cfg().labels.all\"\n                  [showClear]=\"true\"\n                  [ngModel]=\"service.filterValue(col.field)\"\n                  (ngModelChange)=\"service.setFilter(col.field, $event)\"\n                />\n              }\n              @case ('date') {\n                <p-datepicker\n                  appendTo=\"body\"\n                  [attr.data-testid]=\"'st-filter-' + col.field\"\n                  [attr.aria-label]=\"col.header ?? col.field\"\n                  [showIcon]=\"true\"\n                  [showClear]=\"true\"\n                  [selectionMode]=\"cfg().filters.dateRange ? 'range' : 'single'\"\n                  [ngModel]=\"service.filterValue(col.field)\"\n                  (ngModelChange)=\"service.setFilter(col.field, $event)\"\n                />\n              }\n              @case ('number') {\n                <p-inputnumber\n                  [attr.data-testid]=\"'st-filter-' + col.field\"\n                  [attr.aria-label]=\"col.header ?? col.field\"\n                  mode=\"decimal\"\n                  [showButtons]=\"cfg().filters.numberShowButtons\"\n                  [buttonLayout]=\"'stacked'\"\n                  [showClear]=\"true\"\n                  [useGrouping]=\"false\"\n                  [placeholder]=\"service.filterPlaceholder(col)\"\n                  [ngModel]=\"service.filterValue(col.field)\"\n                  (ngModelChange)=\"service.setFilter(col.field, $event)\"\n                />\n              }\n              @case ('currency') {\n                <p-inputnumber\n                  [attr.data-testid]=\"'st-filter-' + col.field\"\n                  [attr.aria-label]=\"col.header ?? col.field\"\n                  mode=\"currency\"\n                  [currency]=\"col.currency ?? cfg().filters.currency\"\n                  [locale]=\"cfg().locale\"\n                  [minFractionDigits]=\"cfg().filters.currencyFractionDigits\"\n                  [maxFractionDigits]=\"cfg().filters.currencyFractionDigits\"\n                  [showButtons]=\"cfg().filters.numberShowButtons\"\n                  [buttonLayout]=\"'stacked'\"\n                  [showClear]=\"true\"\n                  [placeholder]=\"service.filterPlaceholder(col)\"\n                  [ngModel]=\"service.filterValue(col.field)\"\n                  (ngModelChange)=\"service.setFilter(col.field, $event)\"\n                />\n              }\n            }\n          </th>\n        }\n      </tr>\n    }\n  </ng-template>\n\n  <!-- ===== \u0422\u0435\u043B\u043E ===== -->\n  <ng-template #body let-row>\n    <tr data-testid=\"st-row\" [class]=\"service.rowClass(row)\" (click)=\"service.select(row)\">\n      @if (m().checkbox) {\n        <td [class]=\"service.cls('tdCheckbox')\" (click)=\"$event.stopPropagation()\">\n          <p-checkbox\n            data-testid=\"st-check-row\"\n            [binary]=\"true\"\n            [ngModel]=\"service.isChecked(row)\"\n            (onChange)=\"service.check(row, $event.checked)\"\n          />\n        </td>\n      }\n      @for (col of service.orderedColumns(); track col.field) {\n        <td\n          [class]=\"service.cls('td', align(col) + ' ' + (col.class ?? ''))\"\n          [attr.data-testid]=\"'st-cell-' + col.field\"\n          [style.min-width]=\"service.leafWidth(col)\"\n        >\n          @let tpl = cellTpl(col.field);\n          @let text = service.text(row, col);\n          @if (tpl) {\n            <ng-container *ngTemplateOutlet=\"tpl; context: { $implicit: row, row: row, col: col, value: service.value(row, col) }\" />\n          } @else if (col.type === 'boolean') {\n            <i [class]=\"service.isTrue(row, col) ? cfg().icons.yes : cfg().icons.no\"></i>\n          } @else if (col.tooltip === 'dialog') {\n            <div class=\"flex items-center gap-2\">\n              <span [class]=\"service.cls('truncated')\">{{ service.short(text) }}</span>\n              @if (service.isLong(text)) {\n                <p-button data-testid=\"st-info-btn\" size=\"small\" [icon]=\"cfg().icons.info\" (onClick)=\"openInfo(text); $event.stopPropagation()\" />\n              }\n            </div>\n          } @else if (col.tooltip === 'bubble') {\n            <span\n              [class]=\"service.cls('truncated')\"\n              [pTooltip]=\"text\"\n              [tooltipDisabled]=\"!service.isLong(text)\"\n              showDelay=\"500\"\n              tooltipPosition=\"top\"\n              >{{ service.short(text) }}</span\n            >\n          } @else {\n            {{ text }}\n          }\n        </td>\n      }\n    </tr>\n  </ng-template>\n\n  <ng-template #emptymessage>\n    <tr>\n      <td [attr.colspan]=\"colspan()\" class=\"st-empty\" data-testid=\"st-empty\">\n        <div [class]=\"service.cls('emptyMessage')\">\n          <i [class]=\"cfg().icons.empty\" class=\"st-empty-message-icon\" aria-hidden=\"true\"></i>\n          <span class=\"st-empty-message-text\">{{ cfg().labels.empty }}</span>\n        </div>\n      </td>\n    </tr>\n  </ng-template>\n</p-table>\n\n@if (cfg().filters.togglePosition === 'bottom') {\n  <div class=\"flex justify-end px-3\">\n    <ng-container *ngTemplateOutlet=\"filtersToggle\" />\n  </div>\n}\n\n<!-- \u041C\u043E\u0434\u0443\u043B\u044C: tooltip \u0432 \u0440\u0435\u0436\u0438\u043C\u0435 dialog -->\n<p-dialog [(visible)]=\"infoOpen\" [modal]=\"true\" [header]=\"cfg().labels.info\" [draggable]=\"false\" [style]=\"{ width: '40rem', maxWidth: '95vw' }\">\n  <p data-testid=\"st-info-text\" class=\"whitespace-pre-wrap\">{{ infoText() }}</p>\n</p-dialog>\n", dependencies: [{ kind: "directive", type: NgTemplateOutlet, selector: "[ngTemplateOutlet]", inputs: ["ngTemplateOutletContext", "ngTemplateOutlet", "ngTemplateOutletInjector"] }, { kind: "ngmodule", type: FormsModule }, { kind: "directive", type: i1.DefaultValueAccessor, selector: "input:not([type=checkbox])[formControlName],textarea[formControlName],input:not([type=checkbox])[formControl],textarea[formControl],input:not([type=checkbox])[ngModel],textarea[ngModel],[ngDefaultControl]" }, { kind: "directive", type: i1.NgControlStatus, selector: "[formControlName],[ngModel],[formControl]" }, { kind: "directive", type: i1.NgModel, selector: "[ngModel]:not([formControlName]):not([formControl])", inputs: ["name", "disabled", "ngModel", "ngModelOptions"], outputs: ["ngModelChange"], exportAs: ["ngModel"] }, { kind: "ngmodule", type: TableModule }, { kind: "component", type: i2.Table, selector: "p-table", inputs: ["frozenColumns", "frozenValue", "styleClass", "tableStyle", "tableStyleClass", "paginator", "pageLinks", "rowsPerPageOptions", "alwaysShowPaginator", "paginatorPosition", "paginatorStyleClass", "paginatorDropdownAppendTo", "paginatorDropdownScrollHeight", "currentPageReportTemplate", "showCurrentPageReport", "showJumpToPageDropdown", "showJumpToPageInput", "showFirstLastIcon", "showPageLinks", "defaultSortOrder", "sortMode", "resetPageOnSort", "selectionMode", "selectionPageOnly", "contextMenuSelection", "contextMenuSelectionMode", "dataKey", "metaKeySelection", "rowSelectable", "rowTrackBy", "lazy", "lazyLoadOnInit", "compareSelectionBy", "csvSeparator", "exportFilename", "filters", "globalFilterFields", "filterDelay", "filterLocale", "expandedRowKeys", "editingRowKeys", "rowExpandMode", "scrollable", "rowGroupMode", "scrollHeight", "virtualScroll", "virtualScrollItemSize", "virtualScrollOptions", "virtualScrollDelay", "frozenWidth", "contextMenu", "resizableColumns", "columnResizeMode", "reorderableColumns", "loading", "loadingIcon", "showLoader", "rowHover", "customSort", "showInitialSortBadge", "exportFunction", "exportHeader", "stateKey", "stateStorage", "editMode", "groupRowsBy", "size", "showGridlines", "stripedRows", "groupRowsByOrder", "responsiveLayout", "breakpoint", "paginatorLocale", "value", "columns", "first", "rows", "totalRecords", "sortField", "sortOrder", "multiSortMeta", "selection", "selectAll"], outputs: ["contextMenuSelectionChange", "selectAllChange", "selectionChange", "onRowSelect", "onRowUnselect", "onPage", "onSort", "onFilter", "onLazyLoad", "onRowExpand", "onRowCollapse", "onContextMenuSelect", "onColResize", "onColReorder", "onRowReorder", "onEditInit", "onEditComplete", "onEditCancel", "onHeaderCheckboxToggle", "sortFunction", "firstChange", "rowsChange", "onStateSave", "onStateRestore"] }, { kind: "component", type: Button, selector: "p-button", inputs: ["hostName", "type", "badge", "disabled", "raised", "rounded", "text", "plain", "outlined", "link", "tabindex", "size", "variant", "style", "styleClass", "badgeClass", "badgeSeverity", "ariaLabel", "autofocus", "iconPos", "icon", "label", "loading", "loadingIcon", "severity", "buttonProps", "fluid"], outputs: ["onClick", "onFocus", "onBlur"] }, { kind: "component", type: Checkbox, selector: "p-checkbox, p-checkBox, p-check-box", inputs: ["hostName", "value", "binary", "ariaLabelledBy", "ariaLabel", "tabindex", "inputId", "inputStyle", "styleClass", "inputClass", "indeterminate", "formControl", "checkboxIcon", "readonly", "autofocus", "trueValue", "falseValue", "variant", "size"], outputs: ["onChange", "onFocus", "onBlur"] }, { kind: "directive", type: InputText, selector: "[pInputText]", inputs: ["hostName", "ptInputText", "pSize", "variant", "fluid", "invalid"] }, { kind: "component", type: IconField, selector: "p-iconfield, p-iconField, p-icon-field", inputs: ["hostName", "iconPosition", "styleClass"] }, { kind: "component", type: InputIcon, selector: "p-inputicon, p-inputIcon", inputs: ["hostName", "styleClass"] }, { kind: "component", type: Select, selector: "p-select", inputs: ["id", "scrollHeight", "filter", "panelStyle", "styleClass", "panelStyleClass", "readonly", "editable", "tabindex", "placeholder", "loadingIcon", "filterPlaceholder", "filterLocale", "inputId", "dataKey", "filterBy", "filterFields", "autofocus", "resetFilterOnHide", "checkmark", "dropdownIcon", "loading", "optionLabel", "optionValue", "optionDisabled", "optionGroupLabel", "optionGroupChildren", "group", "showClear", "emptyFilterMessage", "emptyMessage", "lazy", "virtualScroll", "virtualScrollItemSize", "virtualScrollOptions", "overlayOptions", "ariaFilterLabel", "ariaLabel", "ariaLabelledBy", "filterMatchMode", "tooltip", "tooltipPosition", "tooltipPositionStyle", "tooltipStyleClass", "focusOnHover", "selectOnFocus", "autoOptionFocus", "autofocusFilter", "filterValue", "options", "appendTo"], outputs: ["onChange", "onFilter", "onFocus", "onBlur", "onClick", "onShow", "onHide", "onClear", "onLazyLoad"] }, { kind: "component", type: DatePicker, selector: "p-datePicker, p-datepicker, p-date-picker", inputs: ["iconDisplay", "styleClass", "inputStyle", "inputId", "inputStyleClass", "placeholder", "ariaLabelledBy", "ariaLabel", "iconAriaLabel", "dateFormat", "multipleSeparator", "rangeSeparator", "inline", "showOtherMonths", "selectOtherMonths", "showIcon", "icon", "readonlyInput", "shortYearCutoff", "hourFormat", "timeOnly", "stepHour", "stepMinute", "stepSecond", "showSeconds", "showOnFocus", "showWeek", "startWeekFromFirstDayOfYear", "showClear", "dataType", "selectionMode", "maxDateCount", "showButtonBar", "todayButtonStyleClass", "clearButtonStyleClass", "autofocus", "autoZIndex", "baseZIndex", "panelStyleClass", "panelStyle", "keepInvalid", "hideOnDateTimeSelect", "touchUI", "timeSeparator", "focusTrap", "showTransitionOptions", "hideTransitionOptions", "tabindex", "minDate", "maxDate", "disabledDates", "disabledDays", "showTime", "responsiveOptions", "numberOfMonths", "firstDayOfWeek", "view", "defaultDate", "appendTo"], outputs: ["onFocus", "onBlur", "onClose", "onSelect", "onClear", "onInput", "onTodayClick", "onClearClick", "onMonthChange", "onYearChange", "onClickOutside", "onShow"] }, { kind: "component", type: AutoComplete, selector: "p-autoComplete, p-autocomplete, p-auto-complete", inputs: ["minLength", "minQueryLength", "delay", "panelStyle", "styleClass", "panelStyleClass", "inputStyle", "inputId", "inputStyleClass", "placeholder", "readonly", "scrollHeight", "lazy", "virtualScroll", "virtualScrollItemSize", "virtualScrollOptions", "autoHighlight", "forceSelection", "type", "autoZIndex", "baseZIndex", "ariaLabel", "dropdownAriaLabel", "ariaLabelledBy", "dropdownIcon", "unique", "group", "completeOnFocus", "showClear", "dropdown", "showEmptyMessage", "dropdownMode", "multiple", "addOnTab", "tabindex", "dataKey", "emptyMessage", "showTransitionOptions", "hideTransitionOptions", "autofocus", "autocomplete", "optionGroupChildren", "optionGroupLabel", "overlayOptions", "suggestions", "optionLabel", "optionValue", "id", "searchMessage", "emptySelectionMessage", "selectionMessage", "autoOptionFocus", "selectOnFocus", "searchLocale", "optionDisabled", "focusOnHover", "typeahead", "addOnBlur", "separator", "appendTo"], outputs: ["completeMethod", "onSelect", "onUnselect", "onAdd", "onFocus", "onBlur", "onDropdownClick", "onClear", "onInputKeydown", "onKeyUp", "onShow", "onHide", "onLazyLoad"] }, { kind: "component", type: InputNumber, selector: "p-inputNumber, p-inputnumber, p-input-number", inputs: ["showButtons", "format", "buttonLayout", "inputId", "styleClass", "placeholder", "tabindex", "title", "ariaLabelledBy", "ariaDescribedBy", "ariaLabel", "ariaRequired", "autocomplete", "incrementButtonClass", "decrementButtonClass", "incrementButtonIcon", "decrementButtonIcon", "readonly", "allowEmpty", "locale", "localeMatcher", "mode", "currency", "currencyDisplay", "useGrouping", "minFractionDigits", "maxFractionDigits", "prefix", "suffix", "inputStyle", "inputStyleClass", "showClear", "autofocus"], outputs: ["onInput", "onFocus", "onBlur", "onKeyDown", "onClear"] }, { kind: "directive", type: Tooltip, selector: "[pTooltip]", inputs: ["tooltipPosition", "tooltipEvent", "positionStyle", "tooltipStyleClass", "tooltipZIndex", "escape", "showDelay", "hideDelay", "life", "positionTop", "positionLeft", "autoHide", "fitContent", "hideOnEscape", "pTooltip", "tooltipDisabled", "tooltipOptions", "appendTo", "ptTooltip"] }, { kind: "component", type: Dialog, selector: "p-dialog", inputs: ["hostName", "header", "draggable", "resizable", "contentStyle", "contentStyleClass", "modal", "closeOnEscape", "dismissableMask", "rtl", "closable", "breakpoints", "styleClass", "maskStyleClass", "maskStyle", "showHeader", "blockScroll", "autoZIndex", "baseZIndex", "minX", "minY", "focusOnShow", "maximizable", "keepInViewport", "focusTrap", "transitionOptions", "closeIcon", "closeAriaLabel", "closeTabindex", "minimizeIcon", "maximizeIcon", "closeButtonProps", "maximizeButtonProps", "visible", "style", "position", "role", "appendTo", "content", "contentTemplate", "footerTemplate", "closeIconTemplate", "maximizeIconTemplate", "minimizeIconTemplate", "headlessTemplate"], outputs: ["onShow", "onHide", "visibleChange", "onResizeInit", "onResizeEnd", "onDragEnd", "onMaximize"] }, { kind: "component", type: Breadcrumb, selector: "p-breadcrumb", inputs: ["model", "style", "styleClass", "home", "homeAriaLabel"], outputs: ["onItemClick"] }] });
}
i0.ɵɵngDeclareClassMetadata({ minVersion: "12.0.0", version: "20.3.35", ngImport: i0, type: SimpleTable, decorators: [{
            type: Component,
            args: [{ selector: 'lib-simple-table', imports: [
                        NgTemplateOutlet,
                        FormsModule,
                        TableModule,
                        Button,
                        Checkbox,
                        InputText,
                        IconField,
                        InputIcon,
                        Select,
                        DatePicker,
                        AutoComplete,
                        InputNumber,
                        Tooltip,
                        Dialog,
                        Breadcrumb,
                    ], providers: [SimpleTableService], host: {
                        '[class]': 'rootClass()',
                        '[attr.aria-busy]': 'isTableLoading()',
                        'data-testid': 'st-root',
                    }, template: "<!-- \u041A\u043D\u043E\u043F\u043A\u0430 \u0442\u0443\u043B\u0431\u0430\u0440\u0430 -->\n<ng-template #btn let-b>\n  <p-button\n    [attr.data-testid]=\"'st-btn-' + b.key\"\n    [label]=\"b.label\"\n    [icon]=\"b.icon\"\n    [title]=\"b.title ?? b.label ?? ''\"\n    [disabled]=\"service.isButtonDisabled(b)\"\n    [loading]=\"service.isButtonLoading(b)\"\n    (onClick)=\"service.runButton(b)\"\n  />\n</ng-template>\n\n<!-- \u041A\u043D\u043E\u043F\u043A\u0430 \u0441\u0432\u043E\u0440\u0430\u0447\u0438\u0432\u0430\u043D\u0438\u044F \u0441\u0442\u0440\u043E\u043A\u0438 \u0444\u0438\u043B\u044C\u0442\u0440\u043E\u0432 -->\n<ng-template #filtersToggle>\n  @if (service.filtersToggleVisible()) {\n    <p-button\n      data-testid=\"st-filters-toggle\"\n      [class]=\"service.cls('filtersToggle')\"\n      size=\"small\"\n      [severity]=\"'secondary'\"\n      [variant]=\"'text'\"\n      [icon]=\"service.filtersCollapsed() ? cfg().icons.filtersExpand : cfg().icons.filtersCollapse\"\n      [label]=\"cfg().labels.all\"\n      [attr.aria-expanded]=\"!service.filtersCollapsed()\"\n      (onClick)=\"service.toggleFilters()\"\n    />\n  }\n</ng-template>\n\n<!-- \u0418\u043A\u043E\u043D\u043A\u0430 + \u0442\u0435\u043A\u0441\u0442 + \u043A\u043D\u043E\u043F\u043A\u0438 \u0432\u043D\u0443\u0442\u0440\u0438 <th> -->\n<ng-template #thContent let-cell>\n  <div [class]=\"cell.layoutClass\">\n    @if (service.buttonsAt(cell, 'left').length) {\n      <span [class]=\"service.cls('thButtons')\">\n        @for (b of service.buttonsAt(cell, 'left'); track b.key) {\n          <ng-container *ngTemplateOutlet=\"headerBtn; context: { $implicit: b, cell: cell }\" />\n        }\n      </span>\n    }\n    @if (cell.icon && cell.iconPosition === 'left') {\n      <i [class]=\"service.cls('thIcon', cell.icon)\"></i>\n    }\n    @let tpl = headerTpl(cell.key);\n    @if (tpl) {\n      <ng-container *ngTemplateOutlet=\"tpl; context: { $implicit: cell.col ?? cell.group, col: cell.col, cell: cell }\" />\n    } @else {\n      <span>{{ cell.text }}</span>\n    }\n    @if (cell.icon && cell.iconPosition === 'right') {\n      <i [class]=\"service.cls('thIcon', cell.icon)\"></i>\n    }\n    <!-- \u041C\u043E\u0434\u0443\u043B\u044C: sorting (\u0442\u043E\u043B\u044C\u043A\u043E \u043A\u043E\u043B\u043E\u043D\u043A\u0438-\u043B\u0438\u0441\u0442\u044B) -->\n    @if (cell.col?.sortable && m().sorting) {\n      <i [class]=\"service.sortIcon(cell.col)\" class=\"st-sort-icon ml-1\" [class.st-sort-icon-active]=\"service.ariaSort(cell.col!) !== 'none'\"></i>\n    }\n    @if (service.buttonsAt(cell, 'right').length) {\n      <span [class]=\"service.cls('thButtons')\">\n        @for (b of service.buttonsAt(cell, 'right'); track b.key) {\n          <ng-container *ngTemplateOutlet=\"headerBtn; context: { $implicit: b, cell: cell }\" />\n        }\n      </span>\n    }\n  </div>\n</ng-template>\n\n<!-- \u041A\u043D\u043E\u043F\u043A\u0430 \u0430\u043A\u0442\u0438\u0432\u043D\u043E\u0441\u0442\u0438 \u0432 \u0437\u0430\u0433\u043E\u043B\u043E\u0432\u043A\u0435 -->\n<ng-template #headerBtn let-b let-cell=\"cell\">\n  <p-button\n    [attr.data-testid]=\"'st-th-btn-' + b.key\"\n    [severity]=\"'secondary'\"\n    [rounded]=\"true\"\n    [text]=\"!b.label\"\n    size=\"small\"\n    [label]=\"b.label\"\n    [icon]=\"b.icon\"\n    [title]=\"b.title ?? b.label ?? ''\"\n    [disabled]=\"!!b.disabled\"\n    [loading]=\"service.isHeaderButtonLoading(b)\"\n    (onClick)=\"service.runHeaderButton(cell, b, $event)\"\n  />\n</ng-template>\n\n<!-- \u041C\u043E\u0434\u0443\u043B\u044C: toolbar -->\n@if (m().toolbar) {\n  <div [class]=\"service.cls('toolbar')\">\n    @if (m().refresh) {\n      <p-button data-testid=\"st-refresh\" icon=\"pi pi-refresh\" [label]=\"cfg().labels.refresh\" (onClick)=\"service.refresh()\" />\n    }\n    @for (b of leftButtons(); track b.key) {\n      <ng-container *ngTemplateOutlet=\"btn; context: { $implicit: b }\" />\n    }\n    @if (breadcrumb().length) {\n      <p-breadcrumb [model]=\"breadcrumb()\" />\n    }\n    <ng-content select=\"[stToolbar]\" />\n    <div [class]=\"service.cls('toolbarEnd')\">\n      @if (cfg().filters.togglePosition === 'toolbar') {\n        <ng-container *ngTemplateOutlet=\"filtersToggle\" />\n      }\n      @for (b of rightButtons(); track b.key) {\n        <ng-container *ngTemplateOutlet=\"btn; context: { $implicit: b }\" />\n      }\n    </div>\n  </div>\n}\n\n@if (cfg().filters.togglePosition === 'top') {\n  <div class=\"flex justify-end px-3\">\n    <ng-container *ngTemplateOutlet=\"filtersToggle\" />\n  </div>\n}\n\n<p-table\n  [value]=\"service.rows()\"\n  [columns]=\"service.orderedColumns()\"\n  [dataKey]=\"cfg().dataKey\"\n  [loading]=\"isTableLoading()\"\n  [scrollable]=\"true\"\n  [scrollHeight]=\"height()\"\n  [size]=\"pSize()\"\n  [showGridlines]=\"cfg().gridlines\"\n  [stripedRows]=\"cfg().striped\"\n>\n  <!-- ===== \u0428\u0430\u043F\u043A\u0430: \u043C\u043D\u043E\u0433\u043E\u0443\u0440\u043E\u0432\u043D\u0435\u0432\u0430\u044F, \u0441\u0442\u0440\u043E\u043A\u0438 \u0441\u0447\u0438\u0442\u0430\u0435\u0442 \u0441\u0435\u0440\u0432\u0438\u0441 ===== -->\n  <ng-template #header>\n    @for (row of service.headerRows(); track row.index) {\n      <tr>\n        @for (cell of row.cells; track cell.key + '-' + cell.level) {\n          <th\n            [class]=\"service.thClass(cell)\"\n            [attr.colspan]=\"cell.colspan > 1 ? cell.colspan : null\"\n            [attr.rowspan]=\"cell.rowspan > 1 ? cell.rowspan : null\"\n            [attr.data-testid]=\"cell.kind === 'checkbox' ? 'st-th-checkbox' : 'st-th-' + cell.key\"\n            [attr.aria-sort]=\"cell.col?.sortable && m().sorting ? service.ariaSort(cell.col!) : null\"\n            [style.min-width]=\"cell.kind === 'column' ? service.leafWidth(cell.col!) : null\"\n            (click)=\"cell.col ? service.toggleSort(cell.col) : null\"\n          >\n            @if (cell.kind === 'checkbox') {\n              <!-- \u041C\u043E\u0434\u0443\u043B\u044C: checkbox. \u0415\u0441\u043B\u0438 \u00AB\u0432\u044B\u0431\u0440\u0430\u0442\u044C \u0432\u0441\u0435\u00BB \u043F\u0435\u0440\u0435\u043D\u0435\u0441\u0451\u043D \u0432 \u0441\u0442\u0440\u043E\u043A\u0443 \u0444\u0438\u043B\u044C\u0442\u0440\u043E\u0432 \u2014 \u0432 \u0448\u0430\u043F\u043A\u0435 \u043F\u0443\u0441\u0442\u043E -->\n              @if (!service.checkAllInFilters()) {\n                <p-checkbox\n                  data-testid=\"st-check-all\"\n                  [binary]=\"true\"\n                  [ngModel]=\"service.allChecked()\"\n                  (onChange)=\"service.checkAll($event.checked)\"\n                />\n              }\n            } @else {\n              <ng-container *ngTemplateOutlet=\"thContent; context: { $implicit: cell }\" />\n            }\n          </th>\n        }\n      </tr>\n    }\n\n    <!-- \u041C\u043E\u0434\u0443\u043B\u044C: filters -->\n    @if (service.showFiltersRow()) {\n      <tr data-testid=\"st-filters-row\">\n        @if (m().checkbox) {\n          <th [class]=\"service.cls('thCheckbox')\">\n            @if (service.checkAllInFilters()) {\n              <p-checkbox\n                data-testid=\"st-check-all\"\n                [binary]=\"true\"\n                [ngModel]=\"service.allChecked()\"\n                (onChange)=\"service.checkAll($event.checked)\"\n              />\n            }\n          </th>\n        }\n        @for (col of service.orderedColumns(); track col.field) {\n          <th [class]=\"service.cls('filterCell')\">\n            @switch (col.filter) {\n              @case ('text') {\n                <p-iconfield>\n                  <p-inputicon class=\"pi pi-search\" />\n                  <input\n                    pInputText\n                    type=\"text\"\n                    size=\"small\"\n                    [attr.data-testid]=\"'st-filter-' + col.field\"\n                    [attr.aria-label]=\"col.header ?? col.field\"\n                    [placeholder]=\"service.filterPlaceholder(col)\"\n                    [ngModel]=\"service.filters()[col.field] ?? ''\"\n                    (ngModelChange)=\"service.setFilter(col.field, $event)\"\n                  />\n                </p-iconfield>\n              }\n              @case ('autocomplete') {\n                <p-autoComplete\n                  appendTo=\"body\"\n                  optionLabel=\"label\"\n                  optionValue=\"value\"\n                  [attr.data-testid]=\"'st-filter-' + col.field\"\n                  [attr.aria-label]=\"col.header ?? col.field\"\n                  [suggestions]=\"suggestions(col)\"\n                  [placeholder]=\"service.filterPlaceholder(col)\"\n                  [minLength]=\"cfg().filters.autocompleteMinLength\"\n                  [delay]=\"cfg().filters.autocompleteDelay\"\n                  [typeahead]=\"false\"\n                  [forceSelection]=\"!cfg().filters.autocompleteAllowAny\"\n                  [showClear]=\"true\"\n                  [dropdown]=\"true\"\n                  (completeMethod)=\"onSuggest(col, $event.query)\"\n                  [ngModel]=\"service.filterValue(col.field)\"\n                  (ngModelChange)=\"service.setFilter(col.field, $event)\"\n                />\n              }\n              @case ('select') {\n                <p-select\n                  appendTo=\"body\"\n                  optionLabel=\"label\"\n                  optionValue=\"value\"\n                  [attr.data-testid]=\"'st-filter-' + col.field\"\n                  [attr.aria-label]=\"col.header ?? col.field\"\n                  [options]=\"col.options ?? []\"\n                  [placeholder]=\"col.filterPlaceholder ?? cfg().labels.all\"\n                  [showClear]=\"true\"\n                  [ngModel]=\"service.filterValue(col.field)\"\n                  (ngModelChange)=\"service.setFilter(col.field, $event)\"\n                />\n              }\n              @case ('date') {\n                <p-datepicker\n                  appendTo=\"body\"\n                  [attr.data-testid]=\"'st-filter-' + col.field\"\n                  [attr.aria-label]=\"col.header ?? col.field\"\n                  [showIcon]=\"true\"\n                  [showClear]=\"true\"\n                  [selectionMode]=\"cfg().filters.dateRange ? 'range' : 'single'\"\n                  [ngModel]=\"service.filterValue(col.field)\"\n                  (ngModelChange)=\"service.setFilter(col.field, $event)\"\n                />\n              }\n              @case ('number') {\n                <p-inputnumber\n                  [attr.data-testid]=\"'st-filter-' + col.field\"\n                  [attr.aria-label]=\"col.header ?? col.field\"\n                  mode=\"decimal\"\n                  [showButtons]=\"cfg().filters.numberShowButtons\"\n                  [buttonLayout]=\"'stacked'\"\n                  [showClear]=\"true\"\n                  [useGrouping]=\"false\"\n                  [placeholder]=\"service.filterPlaceholder(col)\"\n                  [ngModel]=\"service.filterValue(col.field)\"\n                  (ngModelChange)=\"service.setFilter(col.field, $event)\"\n                />\n              }\n              @case ('currency') {\n                <p-inputnumber\n                  [attr.data-testid]=\"'st-filter-' + col.field\"\n                  [attr.aria-label]=\"col.header ?? col.field\"\n                  mode=\"currency\"\n                  [currency]=\"col.currency ?? cfg().filters.currency\"\n                  [locale]=\"cfg().locale\"\n                  [minFractionDigits]=\"cfg().filters.currencyFractionDigits\"\n                  [maxFractionDigits]=\"cfg().filters.currencyFractionDigits\"\n                  [showButtons]=\"cfg().filters.numberShowButtons\"\n                  [buttonLayout]=\"'stacked'\"\n                  [showClear]=\"true\"\n                  [placeholder]=\"service.filterPlaceholder(col)\"\n                  [ngModel]=\"service.filterValue(col.field)\"\n                  (ngModelChange)=\"service.setFilter(col.field, $event)\"\n                />\n              }\n            }\n          </th>\n        }\n      </tr>\n    }\n  </ng-template>\n\n  <!-- ===== \u0422\u0435\u043B\u043E ===== -->\n  <ng-template #body let-row>\n    <tr data-testid=\"st-row\" [class]=\"service.rowClass(row)\" (click)=\"service.select(row)\">\n      @if (m().checkbox) {\n        <td [class]=\"service.cls('tdCheckbox')\" (click)=\"$event.stopPropagation()\">\n          <p-checkbox\n            data-testid=\"st-check-row\"\n            [binary]=\"true\"\n            [ngModel]=\"service.isChecked(row)\"\n            (onChange)=\"service.check(row, $event.checked)\"\n          />\n        </td>\n      }\n      @for (col of service.orderedColumns(); track col.field) {\n        <td\n          [class]=\"service.cls('td', align(col) + ' ' + (col.class ?? ''))\"\n          [attr.data-testid]=\"'st-cell-' + col.field\"\n          [style.min-width]=\"service.leafWidth(col)\"\n        >\n          @let tpl = cellTpl(col.field);\n          @let text = service.text(row, col);\n          @if (tpl) {\n            <ng-container *ngTemplateOutlet=\"tpl; context: { $implicit: row, row: row, col: col, value: service.value(row, col) }\" />\n          } @else if (col.type === 'boolean') {\n            <i [class]=\"service.isTrue(row, col) ? cfg().icons.yes : cfg().icons.no\"></i>\n          } @else if (col.tooltip === 'dialog') {\n            <div class=\"flex items-center gap-2\">\n              <span [class]=\"service.cls('truncated')\">{{ service.short(text) }}</span>\n              @if (service.isLong(text)) {\n                <p-button data-testid=\"st-info-btn\" size=\"small\" [icon]=\"cfg().icons.info\" (onClick)=\"openInfo(text); $event.stopPropagation()\" />\n              }\n            </div>\n          } @else if (col.tooltip === 'bubble') {\n            <span\n              [class]=\"service.cls('truncated')\"\n              [pTooltip]=\"text\"\n              [tooltipDisabled]=\"!service.isLong(text)\"\n              showDelay=\"500\"\n              tooltipPosition=\"top\"\n              >{{ service.short(text) }}</span\n            >\n          } @else {\n            {{ text }}\n          }\n        </td>\n      }\n    </tr>\n  </ng-template>\n\n  <ng-template #emptymessage>\n    <tr>\n      <td [attr.colspan]=\"colspan()\" class=\"st-empty\" data-testid=\"st-empty\">\n        <div [class]=\"service.cls('emptyMessage')\">\n          <i [class]=\"cfg().icons.empty\" class=\"st-empty-message-icon\" aria-hidden=\"true\"></i>\n          <span class=\"st-empty-message-text\">{{ cfg().labels.empty }}</span>\n        </div>\n      </td>\n    </tr>\n  </ng-template>\n</p-table>\n\n@if (cfg().filters.togglePosition === 'bottom') {\n  <div class=\"flex justify-end px-3\">\n    <ng-container *ngTemplateOutlet=\"filtersToggle\" />\n  </div>\n}\n\n<!-- \u041C\u043E\u0434\u0443\u043B\u044C: tooltip \u0432 \u0440\u0435\u0436\u0438\u043C\u0435 dialog -->\n<p-dialog [(visible)]=\"infoOpen\" [modal]=\"true\" [header]=\"cfg().labels.info\" [draggable]=\"false\" [style]=\"{ width: '40rem', maxWidth: '95vw' }\">\n  <p data-testid=\"st-info-text\" class=\"whitespace-pre-wrap\">{{ infoText() }}</p>\n</p-dialog>\n" }]
        }], ctorParameters: () => [], propDecorators: { tableData: [{ type: i0.Input, args: [{ isSignal: true, alias: "tableData", required: false }] }], tableColumns: [{ type: i0.Input, args: [{ isSignal: true, alias: "tableColumns", required: false }] }], headerGroups: [{ type: i0.Input, args: [{ isSignal: true, alias: "headerGroups", required: false }] }], tableButtons: [{ type: i0.Input, args: [{ isSignal: true, alias: "tableButtons", required: false }] }], tableConfig: [{ type: i0.Input, args: [{ isSignal: true, alias: "tableConfig", required: false }] }], breadcrumb: [{ type: i0.Input, args: [{ isSignal: true, alias: "breadcrumb", required: false }] }], isTableLoading: [{ type: i0.Input, args: [{ isSignal: true, alias: "isTableLoading", required: false }] }], hasMore: [{ type: i0.Input, args: [{ isSignal: true, alias: "hasMore", required: false }] }], scrollTable: [{ type: i0.Output, args: ["scrollTable"] }], sortTable: [{ type: i0.Output, args: ["sortTable"] }], filterTable: [{ type: i0.Output, args: ["filterTable"] }], refreshTable: [{ type: i0.Output, args: ["refreshTable"] }], selectRowChange: [{ type: i0.Output, args: ["selectRowChange"] }], headerButtonTable: [{ type: i0.Output, args: ["headerButtonTable"] }], cellTpls: [{ type: i0.ContentChildren, args: [i0.forwardRef(() => StCellDirective), { isSignal: true }] }], headerTpls: [{ type: i0.ContentChildren, args: [i0.forwardRef(() => StHeaderDirective), { isSignal: true }] }] } });

/** Один провайдер: PrimeNG + тема + анимации + дефолты таблицы */
function provideSimpleTable(options = {}) {
    return makeEnvironmentProviders([
        provideAnimationsAsync(),
        providePrimeNG({
            theme: {
                preset: options.preset ?? Aura,
                options: {
                    darkModeSelector: options.darkModeSelector ?? '.app-dark',
                    // Чтобы утилиты Tailwind могли переопределять стили PrimeNG
                    cssLayer: { name: 'primeng', order: 'theme, base, primeng' },
                },
            },
        }),
        { provide: SIMPLE_TABLE_DEFAULTS, useValue: mergeConfig(DEFAULT_CONFIG, options.defaults) },
    ]);
}

/**
 * Generated bundle index. Do not edit.
 */

export { DEFAULT_CLASSES, DEFAULT_CONFIG, SIMPLE_TABLE_DEFAULTS, SimpleTable, SimpleTableService, StCellDirective, StHeaderDirective, mergeConfig, provideSimpleTable };
//# sourceMappingURL=youngv-simple-table.mjs.map

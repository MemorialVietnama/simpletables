# @inversion/simple-table

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](https://opensource.org/licenses/MIT)
[![Angular](https://img.shields.io/badge/Angular-20+-dd0031)](https://angular.io/)
[![PrimeNG](https://img.shields.io/badge/PrimeNG-20+-FF7109)](https://primeng.org/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-4+-38bdf8)](https://tailwindcss.com/)
[![Storybook](https://img.shields.io/badge/Storybook-9.0-%23FF4785)](https://storybook.js.org/)

Универсальная data-таблица для Angular 20. Один компонент, переключаемые модули, Tailwind 4 + PrimeNG стилизация, встроенные фильтры, сортировка, бесконечный скролл, чекбоксы и кастомные шаблоны.

---

## Содержание

- [Возможности](#возможности)
- [Быстрый старт](#быстрый-старт)
- [Модули](#модули)
- [API](#api)
  - [Inputs](#inputs)
  - [Outputs](#outputs)
  - [TableColumn](#tablecolumn)
  - [TableButton](#tablebutton)
  - [TableColumnGroup](#tablecolumngroup)
  - [SimpleTableConfig](#simpletableconfig)
- [Использование](#использование)
  - [Базовый пример](#базовый-пример)
  - [Remote-режим](#remotereжим)
  - [Многоуровневая шапка](#многоуровневая-шапка)
  - [Кастомные ячейки и заголовки](#кастомные-ячейки-и-заголовки)
  - [Кнопки тулбара](#кнопки-тулбара)
  - [Динамическая настройка через сервис](#динамическая-настройка-через-сервис)
- [Стили и темы](#стили-и-темы)
  - [CSS-переменные](#css-переменные)
  - [Предустановленные темы](#предустановленные-темы)
  - [Размеры](#размеры)
  - [Кастомизация слотов](#кастомизация-слотов)
- [provideSimpleTable](#providesimpletable)
- [Schematics `ng add`](#schematics-ng-add)
- [E2E-тесты](#e2e-тесты)
- [Storybook](#storybook)
- [Миграция](#миграция)
- [Зависимости](#зависимости)
- [Лицензия](#лицензия)

---

## Возможности

| Возможность | Описание |
|---|---|
| **Модульная архитектура** | Включайте только то, что нужно: `toolbar`, `refresh`, `sorting`, `filters`, `checkbox`, `rowSelect`, `infiniteScroll` |
| **Local / Remote режим** | Таблица сама фильтрует и сортирует данные (`local`) или только шлёт события, а хост управляет данными (`remote`) |
| **10 типов фильтров** | `text`, `autocomplete`, `select`, `multiselect`, `boolean`, `date`, `daterange`, `number`, `numberRange`, `currency` |
| **Многоуровневая шапка** | Группировка колонок с авто-расчётом `colspan` / `rowspan` |
| **Кастомные шаблоны** | `<ng-template stCell="field">` и `<ng-template stHeader="field">` для полной кастомизации ячеек и заголовков |
| **CSS-переменные** | Полное управление цветами, размерами, радиусами через `--st-*` |
| **3 предустановленные темы** | `default` (blue), `ocean` (teal), `sunset` (coral) |
| **3 размера** | `small`, `standard`, `large` |
| **Кнопки с условиями** | `requires: 'none' | 'one' | 'any'` — автоматически управляет активностью кнопок на основе выделения |
| **PrimeNG интеграция** | Все фильтры — нативные компоненты PrimeNG (`p-select`, `p-datepicker`, `p-inputnumber` и т.д.) |
| **Анимации загрузки** | Маска накладывается только на `<tbody>`, не закрывая заголовок |
| **Angular Signals** | Всё состояние — сигналы, реактивная настройка через `SimpleTableService` |

---

## Быстрый старт

### Установка

```bash
# Вариант 1: Schematics (рекомендуется)
ng add @inversion/simple-table

# Вариант 2: Ручная установка
npm install @inversion/simple-table primeng @primeuix/themes primeicons
```

Schematics автоматически:
- Установит зависимости (`primeng`, `@primeuix/themes`, `primeicons`, `tailwindcss`, `@tailwindcss/postcss`, `postcss`)
- Создаст `.postcssrc.json` с конфигуратором Tailwind v4
- Создаст `src/simple-table.css` с `@import "tailwindcss"`, подключением темы и `@source` на библиотеку
- Зарегистрирует стили в `angular.json`
- Добавит `provideSimpleTable()` в `app.config.ts`

### Минимальный пример

```ts
import { Component, viewChild } from '@angular/core';
import { SimpleTable, TableColumn } from '@inversion/simple-table';

interface User {
  id: number;
  name: string;
  email: string;
  age: number;
  active: boolean;
}

@Component({
  selector: 'app-users',
  standalone: true,
  imports: [SimpleTable],
  template: `
    <lib-simple-table
      [tableData]="users"
      [tableColumns]="columns"
      [tableConfig]="{ modules: { checkbox: true, sorting: true } }" />
  `,
})
export class UsersComponent {
  users: User[] = [/* ... */];

  columns: TableColumn<User>[] = [
    { field: 'name', header: 'Имя', sortable: true },
    { field: 'email', header: 'Email' },
    { field: 'age', header: 'Возраст', type: 'number', sortable: true },
    { field: 'active', header: 'Активен', type: 'boolean' },
  ];
}
```

---

## Модули

Все модули включаются через `tableConfig.modules`:

| Модуль | Значение по умолчанию | Описание |
|---|:---:|---|
| `toolbar` | ✅ | Панель с кнопками и хлебными крошками |
| `refresh` | ✅ | Кнопка «Обновить» в тулбаре |
| `sorting` | ✅ | Сортировка по клику на заголовок (`asc → desc → сброс`) |
| `filters` | ✅ | Строка фильтров под шапкой |
| `checkbox` | ❌ | Колонка чекбоксов + «выбрать все» |
| `rowSelect` | ✅ | Выбор одной строки кликом |
| `infiniteScroll` | ❌ | Автозагрузка при прокрутке до низа |

```ts
<tableConfig="{ modules: { checkbox: true, infiniteScroll: true, filters: false } }" />
```

### Режимы работы

- **`mode: 'local'`** (по умолчанию) — таблица сама фильтрует и сортирует `tableData`.
- **`mode: 'remote'`** — таблица только шлёт события `sortTable` и `filterTable`. Хост должен обновить данные сам.

---

## API

### Inputs

| Input | Тип | Описание |
|---|---|---|
| `tableData` | `T[]` | Массив строк данных |
| `tableColumns` | `TableColumn<T>[]` | Описание колонок |
| `headerGroups` | `TableColumnGroup<T>[]` | Многоуровневая шапка (необязательно, авто-группировка из `groupHeader`) |
| `tableButtons` | `TableButton<T>[]` | Кнопки тулбара |
| `tableConfig` | `Partial<SimpleTableConfig>` | Конфигурация таблицы |
| `breadcrumb` | `MenuItem[]` | Хлебные крошки (PrimeNG `p-breadcrumb`) |
| `isTableLoading` | `boolean` | Состояние загрузки (показывает маску на tbody) |
| `hasMore` | `boolean` | Для infiniteScroll: `false` останавливает загрузку |

### Outputs

| Output | Тип | Описание |
|---|---|---|
| `scrollTable` | `void` | Скролл до порога (`scrollThreshold`), триггер infiniteScroll |
| `sortTable` | `SortState` | `{ field: string, order: 1 \| -1 \| null }` |
| `filterTable` | `Record<string, unknown>` | Активные фильтры (debounce 300мс) |
| `refreshTable` | `void` | Клик по кнопке «Обновить» |
| `selectRowChange` | `T[]` | Текущее выделение (чекбоксы или кликнутая строка) |
| `headerButtonTable` | `HeaderButtonContext<T>` | Клик по кнопке в заголовке колонки/группы |

### TableColumn

```ts
interface TableColumn<T> {
  /** Ключ в строке данных (поддерживает 'a.b.c') */
  field: string;
  header?: string;              // Заголовок колонки
  type?: 'text' | 'number' | 'currency' | 'date' | 'boolean';
  width?: string;               // CSS-ширина колонки
  align?: 'left' | 'center' | 'right';
  sortable?: boolean;           // Можно ли сортировать
  headerIcon?: string;          // Иконка заголовка (PrimeNG icon class)
  headerIconPosition?: 'left' | 'right';
  headerAlign?: 'left' | 'center' | 'right';
  headerButtons?: TableHeaderButton<T>[];  // Кнопки в заголовке
  groupHeader?: string;         // Группа для многоуровневой шапки
  filter?: FilterType;          // Тип фильтра
  options?: SelectOption[];     // Опции для select/autocomplete
  filterPlaceholder?: string;   // Placeholder поля фильтра
  filterMatch?: 'eq' | 'gte' | 'lte';  // Сравнение для number/currency
  tooltip?: 'bubble' | 'dialog';  // Обрезка длинного текста
  trueValue?: unknown;          // Значение, считаемое «да» для boolean
  hidden?: boolean;             // Скрыть колонку
  format?: (value: any, row: T) => string;  // Кастомный форматтер
  class?: string;               // Доп. классы ячейки и заголовка
  headerClass?: string;         // Доп. класс заголовка
}
```

### TableButton

```ts
interface TableButton<T> {
  key: string;
  label?: string;
  icon?: string;
  title?: string;
  position?: 'left' | 'right';       // Позиция в тулбаре
  requires?: 'none' | 'one' | 'any'; // Условие активности:
                                     // 'none' — всегда, 'one' — ровно 1 строка,
                                     // 'any' — одна или более
  disabled?: boolean | ((selection: T[]) => boolean);
  loading?: boolean | Signal<boolean>;
  command: (selection: T[]) => void; // Вызывается с выбранными строками
}
```

### TableColumnGroup

```ts
interface TableColumnGroup<T> {
  header: string;
  key?: string;
  icon?: string;
  iconPosition?: 'left' | 'right';
  align?: 'left' | 'center' | 'right';
  columns?: string[];               // Поля `field` колонок-листьев
  groups?: TableColumnGroup<T>[];   // Вложенные группы (неограниченная глубина)
  buttons?: TableHeaderButton<T>[]; // Кнопки в заголовке группы
  class?: string;
}
```

### SimpleTableConfig

```ts
interface SimpleTableConfig {
  mode: 'local' | 'remote';         // Режим работы
  dataKey: string;                  // Поле-идентификатор строки (для track и key)
  size: 'small' | 'standard' | 'large';
  theme: string;                    // Имя темы (добавляет класс .st-theme-<theme>)
  height: number | string;          // Высота таблицы (px или CSS-значение)
  locale: string;                   // Локаль для чисел/дат ('ru-RU', 'en-US')
  gridlines: boolean;               // Границы ячеек
  striped: boolean;                 // Полосатая таблица
  truncateAt: number;               // Длина обрезаемого текста (для tooltip)
  scrollThreshold: number;          // За сколько px до низа срабатывает infiniteScroll
  modules: TableModules;
  header: HeaderConfig;             // Настройки заголовков
  filters: FiltersConfig;           // Настройки фильтров
  labels: { refresh: string; empty: string; all: string; info: string };
  icons: { /* PrimeNG icon classes */ };
  classes: Partial<Record<TableSlot, string>>; // Замена CSS-классов слотов
  rowClass?: (row: any) => string;  // Динамический класс строки
}
```

---

## Использование

### Базовый пример

```ts
columns: TableColumn<Contract>[] = [
  { field: 'name',   header: 'Номер',      sortable: true },
  { field: 'status', header: 'Статус',      filter: 'select', options: [
    { label: 'Черновик', value: 'draft' },
    { label: 'Подписан', value: 'signed' },
    { label: 'Отменён',  value: 'cancelled' },
  ]},
  { field: 'date',   header: 'Дата',        type: 'date', filter: 'date' },
  { field: 'signed', header: 'Подпись',     type: 'boolean', trueValue: 'YES' },
  { field: 'note',   header: 'Заметка',     tooltip: 'bubble' },
];
```

```html
<lib-simple-table
  [tableData]="rows"
  [tableColumns]="columns"
  [tableButtons]="buttons"
  [tableConfig]="{ dataKey: 'contractId', modules: { checkbox: true } }"
  [isTableLoading]="loading"
  (sortTable)="onSort($event)"
  (filterTable)="onFilter($event)"
  (refreshTable)="reload()"
  (selectRowChange)="onSelect($event)" />
```

### Remote-режим

Для серверной сортировки и фильтрации:

```ts
tableConfig = {
  mode: 'remote',
  modules: { sorting: true, filters: true }
};

onSort(state: SortState) {
  this.http.get('/api/contracts', { params: { sort: state.field, order: state.order } })
    .subscribe(data => this.rows = data);
}

onFilter(filters: Record<string, unknown>) {
  this.http.get('/api/contracts', { params: filters })
    .subscribe(data => this.rows = data);
}
```

### Многоуровневая шапка

```ts
groups: TableColumnGroup<Contract>[] = [
  {
    header: 'Основное',
    columns: ['name', 'status'],
    icon: 'pi pi-file'
  },
  {
    header: 'Детали',
    columns: ['date', 'signed'],
    groups: [
      { header: 'Подписание', columns: ['signedBy', 'signedDate'] }
    ]
  }
];
```

```html
<lib-simple-table
  [tableColumns]="columns"
  [headerGroups]="groups" />
```

### Кастомные ячейки и заголовки

```html
<lib-simple-table [tableColumns]="columns" [tableData]="rows">

  <!-- Кастомная ячейка: inline-select -->
  <ng-template stCell="status" let-row let-value="value">
    <p-select
      [ngModel]="value"
      (ngModelChange)="row.status = $event"
      [options]="statuses"
      [size]="pSize" />
  </ng-template>

  <!-- Кастомный заголовок: иконка + текст -->
  <ng-template stHeader="status" let-col>
    <i class="pi pi-flag" style="color: var(--st-accent)"></i>
    {{ col.header }}
  </ng-template>

</lib-simple-table>
```

В шаблоны передаются:
- `let-row` — вся строка данных
- `let-col` — объект колонки
- `let-value` — значение поля текущей ячейки

### Кнопки тулбара

```ts
buttons: TableButton<Contract>[] = [
  {
    key: 'delete',
    label: 'Удалить',
    icon: 'pi pi-trash',
    requires: 'any',  // Активна, когда выбрана ≥ 1 строка
    command: (selection) => this.deleteContracts(selection)
  },
  {
    key: 'export',
    label: 'Экспорт',
    icon: 'pi pi-download',
    position: 'right',
    requires: 'none',  // Всегда активна
    command: () => this.exportAll()
  }
];
```

### Динамическая настройка через сервис

Состояние таблицы живёт в `SimpleTableService` (свой экземпляр на каждую таблицу, всё — сигналы):

```ts
import { viewChild, Component } from '@angular/core';
import { SimpleTable } from '@inversion/simple-table';

@Component({/* ... */})
export class MyComponent {
  table = viewChild.required(SimpleTable);

  // Переключить чекбоксы
  enableCheckboxes() {
    this.table().service.configure({ modules: { checkbox: true } });
  }

  // Заменить колонки
  updateColumns(newCols: TableColumn<Contract>[]) {
    this.table().service.columns.set(newCols);
  }

  // Прочитать выделение
  get selectedRows() {
    return this.table().service.selection();
  }
}
```

---

## Стили и темы

### CSS-переменные

Все переменные применяются к `.st-root` (или любому родителю):

```css
.my-table {
  --st-bg: #f9fafb;
  --st-border: #d1d5db;
  --st-accent: #6366f1;
  --st-radius: 8px;
}
```

| Переменная | Описание | По умолчанию |
|---|---|---|
| `--st-bg` | Фон таблицы | `#ffffff` |
| `--st-border` | Цвет границ | `#e2e8f0` |
| `--st-text` | Основной текст | `#1e293b` |
| `--st-text-secondary` | Вторичный текст | `#64748b` |
| `--st-hover` | Фон при наведении | `#f8fafc` |
| `--st-active` | Фон активной строки | `#eff6ff` |
| `--st-checked` | Фон отмеченных строк | `#eff6ff` |
| `--st-header-bg` | Фон заголовка | `#f8fafc` |
| `--st-header-text` | Текст заголовка | `#1e293b` |
| `--st-toolbar-bg` | Фон тулбара | `#f8fafc` |
| `--st-accent` | Акцентный цвет | `#3b82f6` |
| `--st-radius` | Радиус скругления | `6px` |
| `--st-font` | Шрифт | System font stack |
| `--st-cell-padding` | Отступы ячеек | `0.5rem 0.75rem` |
| `--st-cell-font-size` | Размер шрифта ячеек | `0.875rem` |
| `--st-header-font-size` | Размер шрифта заголовков | `0.8125rem` |
| `--st-filter-font-size` | Размер шрифта фильтров | `0.8125rem` |

### Предустановленные темы

| Тема | Акцент | Класс |
|---|---|---|
| Default (синяя) | `#3b82f6` | `st-theme-default` |
| Ocean (бирюзовая) | `#0891b2` | `st-theme-ocean` |
| Sunset (коралловая) | `#ea580c` | `st-theme-sunset` |

```html
<lib-simple-table [tableConfig]="{ theme: 'ocean' }" />
```

Подключите нужную тему в `simple-table.css`:

```css
@import "tailwindcss";
@import "node_modules/@inversion/simple-table/styles/theme.css";
@import "node_modules/@inversion/simple-table/styles/theme-ocean.css";
@source "node_modules/@inversion/simple-table";
```

### Размеры

```html
<lib-simple-table [tableConfig]="{ size: 'small' }" />
```

| Размер | Шрифт ячеек | Отступы |
|---|---|---|
| `small` | `0.75rem` | `0.25rem 0.5rem` |
| `standard` | `0.875rem` | `0.5rem 0.75rem` |
| `large` | `1rem` | `0.75rem 1rem` |

### Кастомизация слотов

Замените CSS-классы любого слота целиком:

```ts
tableConfig = {
  classes: {
    root: 'my-custom-root rounded-xl shadow-lg',
    row: 'my-row-class',
    th: 'uppercase tracking-wider',
    td: 'font-mono',
    emptyMessage: 'py-12',
  }
};
```

Доступные слоты: `root`, `toolbar`, `toolbarEnd`, `th`, `thCheckbox`, `thGroup`, `thContent`, `thIcon`, `thButtons`, `filterCell`, `filtersToggle`, `row`, `rowActive`, `rowChecked`, `td`, `tdCheckbox`, `truncated`, `emptyMessage`.

Динамический класс строки:

```ts
tableConfig = {
  rowClass: (row) => row.isLocked ? 'st-locked' : ''
};
```

---

## provideSimpleTable

Глобальный провайдер для `app.config.ts`:

```ts
import { provideSimpleTable } from '@inversion/simple-table';
import Lara from '@primeuix/themes/lara';

export const appConfig: ApplicationConfig = {
  providers: [
    provideSimpleTable({
      defaults: {
        size: 'small',
        locale: 'en-US',
        modules: { checkbox: true },
      },
      preset: Lara,  // Тема PrimeNG (по умолчанию Aura)
      darkModeSelector: '.app-dark',  // Селектор для тёмной темы
    }),
  ],
};
```

---

## Schematics `ng add`

```bash
ng add @inversion/simple-table            # в текущий application-проект
ng add @inversion/simple-table --project=my-app  # в указанный проект
```

Что делает schematics:

1. **Устанавливает зависимости**: `primeng`, `@primeuix/themes`, `primeicons`, `tailwindcss`, `@tailwindcss/postcss`, `postcss`
2. **Создаёт `.postcssrc.json`** с конфигуратором Tailwind v4
3. **Создаёт `src/simple-table.css`** с Tailwind, подключением темы и `@source` на библиотеку
4. **Регистрирует стили** в `angular.json` (включая `primeicons.css`)
5. **Добавляет `provideSimpleTable()`** в `app.config.ts`

### Локальная установка (до публикации в NPM)

```bash
npm run pack:lib
ng add ./dist/simple-table/inversion-simple-table-0.1.0.tgz
```

---

## E2E-тесты

Проект использует **Playwright** для тестирования через Storybook.

```bash
# Первый запуск: установить браузер
npx playwright install chromium

# Запуск тестов
npm run test:e2e

# UI-режим
npm run test:e2e:ui
```

Тесты автоматически поднимают Storybook, открывают `iframe.html` и проверяют рендеринг, размеры, модули и взаимодействие.

---

## Storybook

Документация и визуальные примеры через Storybook v9:

```bash
npm run storybook          # dev-сервер на :6006
npm run build:storybook    # статическая сборка → storybook-static/
```

Storybook stories находятся в `projects/simple-table/stories/`:
- `basics.stories.ts` — базовый рендеринг, размеры, gridlines, loading
- `customization.stories.ts` — темы, кастомные классы, CSS-переменные
- `modules.stories.ts` — все модули: toolbar, filters, sorting, checkbox, infiniteScroll
- `icons.stories.ts` — иконки PrimeNG

---

## Миграция

### Со старой версии (pre-0.1.0)

| Было | Стало |
|---|---|
| `tableColumns: { name, title, type: 'input' }` | `{ field, header, filter: 'text' }` |
| `tableFormGroup` | Не нужен, фильтры управляются через сервис |
| `tableButtons` с `title === 'Печать'` и проверками в шаблоне | `requires: 'any' \| 'one' \| 'none'` |
| `ngx-infinite-scroll` | Встроенный модуль `infiniteScroll`, зависимость не нужна |

---

## Зависимости

### Peer-зависимости (обязательные)

| Пакет | Версия |
|---|---|
| `@angular/common` | ^20.0.0 |
| `@angular/core` | ^20.0.0 |
| `@angular/forms` | ^20.0.0 |
| `@angular/platform-browser` | ^20.0.0 |
| `@primeuix/themes` | ^1.2.0 |
| `primeicons` | ^7.0.0 |
| `primeng` | ^20.0.0 |
| `rxjs` | ^7.8.0 |

### Зависимости

| Пакет | Версия |
|---|---|
| `tslib` | ^2.8.0 |

### Dev-зависимости проекта

| Пакет | Версия |
|---|---|
| `@angular/*` | ^20.0.0 |
| `@storybook/angular` | ^9.0.0 |
| `@storybook/addon-docs` | ^9.0.0 |
| `@playwright/test` | ^1.50.0 |
| `ng-packagr` | ^20.0.0 |
| `tailwindcss` | ^4.1.0 |
| `@tailwindcss/postcss` | ^4.1.0 |
| `sass` | ^1.80.0 |

---

## Ответственность использования

> ⚠️ **Важно для разработчиков и организаций**

Этот пакет предоставляет UI-компонент таблицы. Вы несёте ответственность за:

1. **Безопасность данных** — таблица не выполняет сетевых запросов. Все данные передаются через `tableData`. При использовании `mode: 'remote'` вы самостоятельно обрабатываете ответы сервера.
2. **XSS-защита** — Angular автоматически экранирует вывод через интерполяцию. Кастомные шаблоны (`stCell`, `stHeader`) получают данные из Angular-контекста, который тоже экранирует HTML. Используйте `innerHTML` в кастомных шаблонах осознанно.
3. **Производительность** — таблица рендерит все строки из `tableData` сразу. Для больших наборов данных (>1000 строк) используйте `infiniteScroll` или серверную пагинацию.
4. **Зависимости** — пакет требует `primeng@^20`, `tailwindcss@^4` и `@angular@^20`. Убедитесь в совместимости версий с вашим проектом.

---

## Лицензия

[MIT License](LICENSE)

Copyright (c) 2025 inversion

---

## Поддержка

- **Storybook-документация**: `npm run storybook`
- **E2E-тесты**: `npm run test:e2e`
- **Issue/PR**: через GitHub репозиторий

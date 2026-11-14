import { NgTemplateOutlet } from '@angular/common';
import {
  afterNextRender,
  Component,
  computed,
  contentChildren,
  DestroyRef,
  effect,
  ElementRef,
  inject,
  input,
  output,
  signal,
  untracked,
} from '@angular/core';
import { outputFromObservable } from '@angular/core/rxjs-interop';
import { FormsModule } from '@angular/forms';
import { MenuItem } from 'primeng/api';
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
import { TableModule } from 'primeng/table';
import { Tooltip } from 'primeng/tooltip';
import { debounceTime } from 'rxjs';
import { SIMPLE_TABLE_DEFAULTS, mergeConfig } from './simple-table.defaults';
import { StCellDirective, StHeaderDirective } from './simple-table.directives';
import { SimpleTableService } from './simple-table.service';
import { DeepPartial, SelectOption, SimpleTableConfig, TableAlign, TableButton, TableColumn, TableColumnGroup } from './simple-table.types';

const ALIGN: Record<TableAlign, string> = { left: 'text-left', center: 'text-center', right: 'text-right' };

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
@Component({
  selector: 'lib-simple-table',
  imports: [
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
  ],
  providers: [SimpleTableService],
  templateUrl: './simple-table.component.html',
  host: {
    '[class]': 'rootClass()',
    '[attr.aria-busy]': 'isTableLoading()',
    'data-testid': 'st-root',
  },
})
export class SimpleTable<T extends Record<string, any> = any> {
  /** Состояние и методы таблицы. Через него можно настраивать таблицу из кода. */
  readonly service = inject(SimpleTableService) as SimpleTableService<T>;
  private readonly defaults = inject(SIMPLE_TABLE_DEFAULTS);
  private readonly host = inject<ElementRef<HTMLElement>>(ElementRef);
  private readonly destroyRef = inject(DestroyRef);

  // ---- входы ----
  readonly tableData = input<T[]>([]);
  readonly tableColumns = input<TableColumn<T>[]>([]);
  /** Верхний уровень многоуровневой шапки */
  readonly headerGroups = input<TableColumnGroup<T>[]>([]);
  readonly tableButtons = input<TableButton<T>[]>([]);
  readonly tableConfig = input<DeepPartial<SimpleTableConfig>>({});
  readonly breadcrumb = input<MenuItem[]>([]);
  readonly isTableLoading = input(false);
  /** Для infiniteScroll: false — больше данных нет, события не шлём */
  readonly hasMore = input(true);

  // ---- выходы ----
  readonly scrollTable = output<void>();
  readonly sortTable = outputFromObservable(this.service.sort$);
  readonly filterTable = outputFromObservable(this.service.filter$.pipe(debounceTime(300)));
  readonly refreshTable = outputFromObservable(this.service.refresh$);
  readonly selectRowChange = outputFromObservable(this.service.selection$);
  readonly headerButtonTable = outputFromObservable(this.service.headerButton$);

  // ---- шаблоны пользователя ----
  private readonly cellTpls = contentChildren(StCellDirective);
  private readonly headerTpls = contentChildren(StHeaderDirective);
  private readonly cellMap = computed(() => new Map(this.cellTpls().map((t) => [t.name(), t.tpl])));
  private readonly headerMap = computed(() => new Map(this.headerTpls().map((t) => [t.name(), t.tpl])));

  // ---- производные значения для шаблона ----
  protected readonly cfg = this.service.config;
  protected readonly m = computed(() => this.cfg().modules);
  protected readonly rootClass = computed(() =>
    this.service.cls('root', `st-size-${this.cfg().size} st-theme-${this.cfg().theme}`),
  );
  protected readonly height = computed(() => {
    const h = this.cfg().height;
    return typeof h === 'number' ? `${h}px` : h;
  });
  protected readonly pSize = computed(() => (this.cfg().size === 'small' ? 'small' : this.cfg().size === 'large' ? 'large' : undefined));
  protected readonly colspan = computed(() => this.service.visibleColumns().length + (this.m().checkbox ? 1 : 0));
  protected readonly leftButtons = computed(() => this.service.buttons().filter((b) => b.position !== 'right'));
  protected readonly rightButtons = computed(() => this.service.buttons().filter((b) => b.position === 'right'));

  protected readonly infoOpen = signal(false);
  protected readonly infoText = signal('');
  /** Подсказки autocomplete последнего запросившего фильтра */
  private readonly suggestState = signal<{ field: string; items: SelectOption[] }>({ field: '', items: [] });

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
    effect(
      () => {
        const collapsed = this.cfg().filters.collapsed;
        untracked(() => this.service.filtersCollapsed.set(collapsed));
      },
      { allowSignalWrites: true },
    );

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

  private readonly onScroll = (e: Event): void => {
    if (!this.m().infiniteScroll || this.isTableLoading() || !this.hasMore()) return;
    const el = e.target as HTMLElement;
    if (el.scrollHeight - el.scrollTop - el.clientHeight <= this.cfg().scrollThreshold) this.scrollTable.emit();
  };

  protected cellTpl(field: string) {
    return this.cellMap().get(field);
  }

  protected headerTpl(field: string) {
    return this.headerMap().get(field);
  }

  protected align(col: TableColumn<T>): string {
    return col.align ? ALIGN[col.align] : '';
  }

  /** Подсказки autocomplete: только для того фильтра, который их запросил */
  protected suggestions(col: TableColumn<T>): SelectOption[] {
    const s = this.suggestState();
    return s.field === col.field ? s.items : (col.options ?? []);
  }

  /** Локальный autocomplete: отбор из `col.options` по подстроке */
  protected onSuggest(col: TableColumn<T>, query: string): void {
    this.suggestState.set({ field: col.field, items: this.service.suggest(col, query) });
  }

  protected openInfo(text: string): void {
    this.infoText.set(text);
    this.infoOpen.set(true);
  }
}

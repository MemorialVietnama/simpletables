import {
  Component,
  EventEmitter,
  Input,
  Output,
  ViewChild,
  OnChanges,
  OnInit,
  SimpleChanges,
  inject,
  ViewEncapsulation,
  OnDestroy
} from '@angular/core';
import { Button } from 'primeng/button';
import { PrimeTemplate, SortEvent } from 'primeng/api';
import { Table, TableModule, TableRowSelectEvent } from 'primeng/table';
import { ToastModule } from 'primeng/toast';
import { InputTextModule } from 'primeng/inputtext';
import { FormGroup, FormsModule, ReactiveFormsModule } from '@angular/forms';
import { BreadcrumbModule } from 'primeng/breadcrumb';
import { DatePicker } from 'primeng/datepicker';
import { Select } from 'primeng/select';
import { InfiniteScrollDirective } from 'ngx-infinite-scroll';
import { TooltipModule } from 'primeng/tooltip';
import { CheckboxChangeEvent, CheckboxModule } from 'primeng/checkbox';
import {
  TableHeader,
  ScrollTableSize,
  ScrollTableSmallLarge,
  ScrollTablePosition
} from './scroll-table.interface';
import { ScrollTableStyle } from './scroll-table.style';
import { IconField } from 'primeng/iconfield';
import { InputIcon } from 'primeng/inputicon';
import { DialogModule } from 'primeng/dialog';
import { SkeletonModule } from 'primeng/skeleton';
import { debounceTime, distinctUntilChanged, Subscription } from 'rxjs';

/**
 * Компонент `ScrollTable` — обёртка над PrimeNG `p-table`
 * с поддержкой фильтров, сортировки, бесконечной прокрутки,
 * чекбоксов, выбора строк и скелетона загрузки.
 * Для работы требуется дополнительно:
 * - `'npx-infinity-scroll^10.0.0
 * - `'primeicons`'
 * - `'tailwindscss'`
 *
 * @example
 * ```html
 * <lib-scroll-table
 *   [tableData]="data"
 *   [tableColumns]="columns"
 *   [tableFormGroup]="form"
 *   [dataKey]="'id'">
 * </lib-scroll-table>
 * ```
 *
 * @example
 * ```ts
 * import { ScrollTable , TableHeader } from '@youngv/scrolltable
 * 
 * export class App {
 * form = new FormGroup({
 *   name: new FormControl<string | null>(null),
 *   surname: new FormControl<string | null>(null),
 *   age: new FormControl<number | null>(null)
 * });
 *
 * columns: TableHeader[] = [
 *   { name: 'name', title: 'Имя' },
 *   { name: 'surname', title: 'Фамилия' },
 *   { name: 'age', title: 'Возраст' }
 * ];
 *
 * data = [{ name: '...', surname: '...', age: 25 }];
 * }
 * ```
 *
 * @template T - тип строки таблицы
 */
@Component({
  selector: 'lib-scroll-table',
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
    DialogModule,
    IconField,
    InputIcon,
    CheckboxModule,
    FormsModule,
    TooltipModule,
    SkeletonModule
  ],
  templateUrl: './scroll-table.template.html',
  // Используем все стили библиеотеки
  styleUrl: '../../../styles/styles.scss',
  // Выключаем включение стилей библиотеки в общий пул стилей primeng angular в другом комопненте
  encapsulation: ViewEncapsulation.Emulated,
  // Обьявляем что class генерируем ль root { lib-scroll-table {...}}
  // Аналогично со style
  host: {
    '[class]': 'cn(cx("root"))',
    '[style]': 'style || null'
  }
})
export class ScrollTable<T> implements OnChanges, OnInit, OnDestroy {
  /** Ссылка на инстанс PrimeNG Table 
   *  Требуется указание #dt в верстке
  */
  @ViewChild('dt') dt!: Table;
  /**
   * Массив фактических данных помещаемую в таблицу
   * @required
   */
  @Input({ required: true }) tableData: T[] = [];

  /**
   * Конфигурация колонок таблицы
   * @required
   * @see TableHeader
   */
  @Input({ required: true }) tableColumns!: TableHeader[];

  /**
   * FormGroup для фильтров таблицы.
   * Ключи контролов должны совпадать с `name` колонок
   * @required
   */
  @Input({ required: true }) tableFormGroup!: FormGroup;

  /**
   * Уникальный ключ строки (используется для selection и trackBy)
   * @required
   * @example 'id'
   */
  @Input({ required: true }) dataKey!: string;

  /**
   * Флаг загрузки таблицы (показывает skeleton)
   * @default false
   */
  @Input() isTableLoading? = false;

  /**
   * Высота контейнера с скролом баром
   * @default 800
   */
  @Input() scrollHeight?: string | number = 800;

  /**
   * Размер таблицы
   * - `'small'` — компактный
   * - `'standard'` — обычный (по умолчанию)
   * - `'large'` — увеличенный
   * @default 'standard'
   */
  @Input() size?: ScrollTableSize = 'standard';

  /**
   * Включает колонку с чекбоксами
   * @default null
   */
  @Input() checkbox?: boolean | null = null;

  /**
   * Размер чекбоксов
   * @default 'large'
   */
  @Input() checkboxSize?: ScrollTableSmallLarge = 'large';

  /**
   * Размер кнопки действий (tooltip)
   * @default 'small'
   */
  @Input() tooltipActionSize: 'small' | 'large' | undefined = 'small';

  /**
   * Иконка кнопки действий.
   * @default 'pi pi-ellipsis-h'
   */
  @Input() tooltipActionIcon = 'pi pi-ellipsis-h';

  /**
   * Позиция всплывающей подсказки относительно строки с текстом
   * @default 'top'
   */
  @Input() tooltipBubblePosition: ScrollTablePosition = 'top';

  /**
   * Максимальная длина текста перед обрезкой (ellipsis)
   * @default 30
   */
  @Input() eclipseValue = 30;

  /**
   * Текст для отображения `true` значений в boolean-колонках
   */
  @Input() booleanTrue?: string;

  /**
   * Текст для отображения `false` значений в boolean-колонках
   */
  @Input() booleanFalse?: string;

  /**
   * Иконка для значения `true` в boolean-колонках
   * @default 'pi pi-check'
   */
  @Input() booleanTrueIcon = 'pi pi-check';

  /**
   * Иконка для значения `false` в boolean-колонках
   * @default 'pi pi-times'
   */
  @Input() booleanFalseIcon = 'pi pi-times';

  /**
   * Дополнительный CSS-класс корневого контейнера
   */
  @Input() styleClass?: string;

  /**
   * Инлайн-стили корневого контейнера.
   */
  @Input() style?: { [klass: string]: any };

  /**
   * Событие выбора строки (single / multiple).
   * Эмитит выбранную строку, массив строк или `null`
   */
  @Output() selectRowChange = new EventEmitter<T | T[] | null>();

  /**
   * Событие изменения выбранных чекбоксами строк
   */
  @Output() checkedRowsChange = new EventEmitter<T[]>();

  /**
   * Событие прокрутки таблицы (для infinite scroll)
   */
  @Output() scrollTable = new EventEmitter<void>();

  /**
   * Событие сортировки таблицы
   */
  @Output() sortTable = new EventEmitter<SortEvent>();

  /**
   * Событие обновления / сброса таблицы
   * Передаёт инстанс `Table`.
   */
  @Output() refreshTable = new EventEmitter<Table>();

  /**
   * Событие изменения фильтров.
   * Передаёт текущие значения FormGroup
   */
  @Output() filterTable = new EventEmitter<Record<string, any>>();

  /** Текущая выбранная строка (single selection) */
  selectedRow: T[] | null = null;

  /** Массив строк, отмеченных чекбоксами */
  checkedRow: T[] = [];

  /** Флаг «выбраны все строки» */
  isAllSelected = false;

  /** Флаг открытия диалога подробной информации */
  isInfoDialog = false;

  /** Оригинальные (неотфильтрованные) данные */
  private originalData: T[] = [];

  /**
   * Состояние сортировки:
   * - `true`  — по возрастанию
   * - `false` — по убыванию
   * - `null`  — сортировка сброшена
   */
  isSorted: boolean | null = null;

  /** Заголовок диалога tooltipAction */
  infoHeader = 'Подробная информация';

  /** Тело диалога информации */
  infoBody = '';

  /** Сервис стилей компонента */
  private scrollTableStyle = inject(ScrollTableStyle);

  /** Подписка на изменения фильтров */
  private filterSub?: Subscription;

  /**
   * Преобразует внутренний `size` в значение, понятное p-table
   * - `'large'` =`'large'`
   * - `'standard'` = `undefined`
   * - `'small'` = `'small'`
   * @returns **'small | 'large' | undefiend**
   */
  get pTableSize(): 'small' | 'large' | undefined {
    if (this.size === 'large') return 'large';
    if (this.size === 'standard') return undefined;
    return 'small';
  }

  /**
   * Нужно ли показывать строку фильтров.
   * Показывается, если включены чекбоксы или хотя бы у одной колонки задан `type`
   * @returns **!!(this.checkbox || this.tableColumns?.some((col) => !!col.type))**
   */
  get showFilterRow(): boolean {
    return !!(this.checkbox || this.tableColumns?.some((col) => !!col.type));
  }

  /**
   * CSS-класс панели выпадающего списка Select
   * в зависимости от размера таблицы.
   * @returns **lib-scroll-table-select-panel-sm** | **lib-scroll-table-select-panel-lg** | **lib-scroll-table-select-panel-standard**
   */
  get selectPanelClass(): string {
    if (this.size === 'small') return 'lib-scroll-table-select-panel-sm';
    if (this.size === 'large') return 'lib-scroll-table-select-panel-lg';
    return 'lib-scroll-table-select-panel-standard';
  }

  /**
   * Получает CSS-классы по ключу из `ScrollTableStyle`.
   *
   * @param key - ключ класса (`root`, `header` и т.д.)
   * @param params - дополнительные параметры для функции класса
   * @see ScrollTableStyle
   * @returns **empty** (!styleClass)
   * @returns **styleClass({ instance: this, ...params })** (styleClass ==='function')
   * @returns **styleClass** (default)
   */
  cx(key: string, params?: Record<string, any>): any {
    const styleClass = (this.scrollTableStyle.classes as any)[key];
    if (!styleClass) return '';
    if (typeof styleClass === 'function') {
      return styleClass({ instance: this, ...params });
    }
    return styleClass;
  }

  /**
   * Утилита объединения CSS-классов.
   * Поддерживает строки, массивы и объекты условий.
   *
   * @param args - произвольные аргументы классов
   * @returns строка с объединёнными классами
   */
  cn(...args: any[]): string {
    const classesArray: string[] = [];
    for (const arg of args) {
      if (!arg) continue;
      if (typeof arg === 'string') {
        classesArray.push(arg);
      } else if (Array.isArray(arg)) {
        classesArray.push(this.cn(...arg));
      } else if (typeof arg === 'object') {
        for (const key in arg) {
          if (arg[key]) classesArray.push(key);
        }
      }
    }
    return classesArray.join(' ');
  }


  ngOnInit(): void {
    // Проверяем что получили корректный массив колонок
    if (!Array.isArray(this.tableColumns)) {
      throw new Error('ScrollTable: [tableColumns] must be an array');
    }

    // Создаем подписку на изменение фильтров
    this.filterSub = this.tableFormGroup?.valueChanges
      .pipe(
        debounceTime(150),
        distinctUntilChanged((a, b) => JSON.stringify(a) === JSON.stringify(b))
      )
      .subscribe(() => this.onFilterChange());
  }

  ngOnDestroy(): void {
    // Отписываемся из подписки при закрытии или уничтожении комопнента
    this.filterSub?.unsubscribe();
  }

  /**
   * Реагирует на изменение `tableData`:
   * @param changes - SimpleChanges - событие изменение angular 
   */
  ngOnChanges(changes: SimpleChanges): void {
    if (changes['tableData']) {
      this.originalData = [...(this.tableData ?? [])];
      this.isSorted = null;
      this.checkedRow = [];
      this.isAllSelected = false;
      this.selectedRow = null;

      if (this.tableFormGroup) {
        const values = this.tableFormGroup.getRawValue();
        const hasFilter = Object.values(values).some(
          // Если фильтр не пустой, и пустой string
          (v) => v != null && !(typeof v === 'string' && v.trim() === '')
        );
        if (hasFilter) {
          this.onFilterChange();
        }
      }
    }
  }

  /** Эмитит событие прокрутки (infinite scroll) */
  onTableScroll(): void {
    this.scrollTable.emit();
  }

  /**
   * Кастомная сортировка
   * При третьем клике (после desc) сбрасывает сортировку
   * и возвращает оригинальные данные
   *
   * @param event - событие сортировки PrimeNG
   */
  customSortFunction(event: SortEvent): void {
    this.sortTable.emit(event);

    if (this.isSorted === false && event.order === 1) {
      this.isSorted = null;
      this.tableData = [...this.originalData];
      this.dt.reset();
      this.tableFormGroup?.reset();
      return;
    }

    if (event.order === 1) {
      this.isSorted = true;
    } else if (event.order === -1) {
      this.isSorted = false;
    }

    this.sortTableData(event);
  }

  /**
   * Локальная сортировка данных
   * Работает если в вызываемом компоненте не обьявлен (sortTable)
   * Сортирует только те данные, которые уже есть в таблице
   * Поддерживает строки (localeCompare) и числа/даты
   *
   * @param event - событие сортировки SortEvent
   */
  private sortTableData(event: SortEvent): void {
    const field = event.field!;
    const order = event.order!;

    this.tableData = [...this.originalData].sort((a, b) => {
      const value1 = (a as any)[field];
      const value2 = (b as any)[field];

      let result = 0;
      if (value1 == null && value2 != null) result = -1;
      else if (value1 != null && value2 == null) result = 1;
      else if (value1 == null && value2 == null) result = 0;
      else if (typeof value1 === 'string' && typeof value2 === 'string') {
        result = value1.localeCompare(value2, 'ru', { numeric: true });
      } else {
        result = value1 < value2 ? -1 : value1 > value2 ? 1 : 0;
      }
      return order * result;
    });
  }

  /**
   * Сброс таблицы:
   * - эмитит refreshTable
   * - очищает данные
   * - сбрасывает форму фильтров и состояние Table
   */
  onRefreshTable(): void {
    this.refreshTable.emit(this.dt);
    this.tableData = [];
    this.originalData = [];
    this.tableFormGroup?.reset();
    this.dt.reset();
  }

  /**
   * Обработчик изменения фильтров
   * Эмитит значения формы и применяет локальную фильтрацию
   * @emits **this.applyLocalFilter(values)**
   */
  onFilterChange(): void {
    if (!this.tableFormGroup) return;
    const values = this.tableFormGroup.getRawValue();

    this.filterTable.emit(values);
    // Фильтр есть, если он не нуллевой,или неизвестный, или пустая строка
    const hasAnyFilter = Object.values(values).some(
      (v) =>
        v !== null &&
        v !== undefined &&
        !(typeof v === 'string' && v.trim() === '')
    );

    if (!hasAnyFilter) {
      this.tableData = [...this.originalData];
      return;
    }

    this.applyLocalFilter(values);
  }

  /**
   * Локальная фильтрация данных по значениям FormGroup.
   * Поддерживает строки (includes) и даты (toDateString).
   *
   * @param values - текущие значения фильтров
   */
  private applyLocalFilter(values: Record<string, any>): void {
    let filtered = [...this.originalData];

    Object.keys(values).forEach((key) => {
      const filterValue = values[key];
      if (
        filterValue === null ||
        filterValue === undefined ||
        (typeof filterValue === 'string' && filterValue.trim() === '')
      ) {
        return;
      }

      filtered = filtered.filter((row) => {
        const cell = (row as any)[key];
        if (cell == null) return false;

        if (filterValue instanceof Date) {
          const cellDate = new Date(cell);
          return cellDate.toDateString() === filterValue.toDateString();
        }

        return String(cell)
          .toLowerCase()
          .includes(String(filterValue).toLowerCase());
      });
    });

    this.tableData = filtered;
  }

  /**
   * Обработчик выбора строки 
   * Игнорирует строки с пустыми значениями
   *
   * @param row - событие выбора строки PrimeNG
   * @emits **this.selectRowChange.emit(this.selectedRow)**
   */
  onSelectRow(row: TableRowSelectEvent): void {
    if (row && row.data) {
      this.selectedRow = [row.data];
      const values = Object.values(row.data);
      if (values.includes('')) {
        return;
      }
      this.selectRowChange.emit(this.selectedRow);
    }
  }

  /** Сброс выбранной строки
   * @emit this.selectRowChange.emit(null);
   */
  onUnselectRow(): void {
    this.selectedRow = null;
    this.selectRowChange.emit(null);
  }

  /**
   * Функция выбора всех строк через чебоксы, путем клика мастер-чекбокса
   *
   * @param event - событие изменения чекбокса
   * @emits this.checkedRowsChange.emit(this.checkedRow) 
   * @emits this.selectRowChange.emit(this.checkedRow)
  }
   */
  onSelectAllChange(event: CheckboxChangeEvent): void {
    const isChecked = !!event.checked;
    this.selectedRow = null;
    this.checkedRow = isChecked ? [...this.tableData] : [];
    this.isAllSelected = isChecked;
    this.checkedRowsChange.emit(this.checkedRow);
    this.selectRowChange.emit(this.checkedRow);
  }

  /**
   * Функция выбора строки через чекбокс
   *
   * @param event - событие изменения чекбокса
   * @param row - строка таблицы
   * @emits this.checkedRowsChange.emit(this.checkedRow)
     @emits this.selectRowChange.emit([...this.checkedRow])
   */
  onSelectCheck(event: CheckboxChangeEvent, row: T): void {
    if (this.selectedRow) {
      this.selectedRow = null;
    }
    if (event.checked) {
      this.checkedRow = [...this.checkedRow, row];
    } else {
      this.checkedRow = this.checkedRow.filter((item) => item !== row);
    }
    this.isAllSelected =
      this.tableData.length > 0 &&
      this.checkedRow.length === this.tableData.length;

    this.checkedRowsChange.emit(this.checkedRow);
    this.selectRowChange.emit([...this.checkedRow]);
  }

  /**
   * Проверяет, выбрана ли строка чекбоксом.
   *
   * @param row - строка таблицы
   * @returns `true`, если строка находится в `checkedRow`
   */
  isRowSelected(row: T): boolean {
    return this.checkedRow.includes(row);
  }

  /**
   * Форматирует дату в строку `дд.мм.гггг
   * Поддерживает `Date` и строки формата `дд-мм-гггг` / ISO
   *
   * @param dateStr - дата
   * @returns отформатированная строка или пустая строка при ошибке
   */
  formatIsoDate(dateStr: string | Date): string {
    if (!dateStr) return '';
    let date: Date;
    if (dateStr instanceof Date) {
      date = dateStr;
    } else {
      const parts = dateStr.split('-');
      if (parts.length === 3) {
        const day = parseInt(parts[0], 10);
        const month = parseInt(parts[1], 10) - 1;
        const year = parseInt(parts[2], 10);
        date = new Date(year, month, day);
      } else {
        date = new Date(dateStr);
      }
    }
    if (isNaN(date.getTime())) return '';

    return date.toLocaleDateString('ru-RU', {
      day: '2-digit',
      month: '2-digit',
      year: 'numeric'
    });
  }

  /**
   * Проверяет, обрезается ли текст в элементе (overflow).
   *
   * @param element - HTML-элемент
   * @returns `true`, если текст не помещается
   */
  isTextOverflowing(element: HTMLElement): boolean {
    if (!element) return false;
    return element.scrollWidth > element.clientWidth;
  }

  /**
   * Открывает диалог с подробной информацией.
   *
   * @param text - текст для отображения
   */
  onOpenInfo(text: string): void {
    this.infoBody = text;
    this.isInfoDialog = true;
  }

  /** Закрывает диалог информации 
   * Очищает infobody = ''
   * Выключает флаг показа модального окна infoDialog = false
  */
  closeDialog(): void {
    this.infoBody = '';
    this.isInfoDialog = false;
  }
}
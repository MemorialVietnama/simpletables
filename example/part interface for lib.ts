/**
 * Тип размеров 
 */
export type ScrollTableSize = 'small' | 'large' | 'standard';
/**
 * Тип для положения текста
 */
export type ScrollTableTextAlign = 'text-left' | 'text-center' | 'text-right';
/**
 * Типы доступных фильтров для заголовков
 */
export type ScrollTableFilterType = 'input' | 'select' | 'date' | 'empty' | string;
/**
 * Тип размеров из двух вариантов
 */
export type ScrollTableSmallLarge = 'small' | 'large';
/**
 * Тип для обозначения положения
 */
export type ScrollTablePosition = 'top' | 'bottom' | 'right' | 'left';

/**
 * Интерфейс для поля p-select где
 * - `'label'` - Отобоажаемое имя элемента
 * - `'valie'` - Значение которое содержит
 * 
 */
export interface SelectOptions<T = string> {
  readonly label: string;
  readonly value: T;
}

/**
 * Интерфейс колонок в таблице p-table
 * Использование интерфейса, но при построении следует точно типизировать значения
 * - `'name'` - Обязательный параметр. 
 * @requires name
 * @example
 * columns: TableHeaders[] = [name: 'column1', ...]
 */
export interface TableHeader {
  /**
   * Обозачает уникальным названием колонку
   * @readonly
   */
  readonly name: string;
  /**
   * Добавляет label как отображаемое имя колонки
   * @readonly
   */
  readonly title?: string;
  /**
   * Принимаем CSS класс для дополнительных стилей
   * @readonly
   */
  readonly style?: string;
  /**
   * Добавить фильтр во вторую строку, с выбранными типом
   * - `'empty'` - пустая строка без фильтра
   * - '`input'` - строка с p-input фильтром для строковых и численных значений
   * - `'date'` - cтока с p-datapicker для сортировки знаений типа Date
   * - `'select'` - строка с p-select для сортировки ограниченых значений
   * @readonly
   * @see ScrollTableFilterType
   */
  readonly type?: ScrollTableFilterType;
  /**
   * Включает для конкретного заголовку сортировку
   * @readonly
   */
  readonly sortable?: boolean;
  /**
   * Включает центрирование колонки и затрагивает как th так и td
   * - `'text-left'` - центрирование по левому краю
   * - `'text-right'` - центрирование по правому краю
   * - `'text-center'` - центрирование по центру колонки
   * @readonly
   */
  readonly textAlign?: ScrollTableTextAlign;
  /**
   * Включение параметров для p-select, если он выбран как тип фильтра
   * @readonly
   */
  readonly options?: SelectOptions[];
  /**
   * Включает режим TRUE | FALSE для колонки
   * Для конкретной работы нужно подавать данные в колонку в трех-форматном формате
   * - Для точного оформления стоит прмиенить в компоненте [booleanTrue] и [booleanFalse]
   */
  readonly booleanIcon?: boolean;
  /**
   * Вкючает всплывающую подсказку на td в колонке
   * @default bubble
   * @readonly
   */
  readonly tooltip?: boolean;
  /**
   * Включить второй режим всплывающей подсказки через кнопку
   * Заменяет bubble на action
   * @readonly
   */
  readonly tooltipActionMode?: boolean;
}
import { Injectable } from '@angular/core';
import { BaseStyle } from 'primeng/base';

/**
 * Карта CSS-классов компонента `ScrollTable`
 * Используется через метод `cx()` (из ./scroll-table.component.ts) в компоненте
 *
 * Каждый ключ соответствует части шаблона:
 * - `root` — корневой контейнер компонента
 * - `container` - контейнер таблицы p-table
 * - `scroll` - контейнер npx-infinity-scroll поверх p-table
 * - `header` — обёртка одной кнопки
 * - `headerCheckbox` - отдельный класс для чекбокса "Выбрать Все"
 * - `body` - контейнер тела таблицы. Содержит класс для td: table-body
 * - `bodyCheckbox` - отдельный класс для чекбоксов в теле таблицы
 * - `row' контейнер строки. Содержит классы для выбранных строк: row-active row-cheked
 * - `textTruncated` - класс для td, к которому применяется text-overflow 
 * - `td-container` - класс обертка для textTruncated
 */

const classes = {
    /**
     * CSS классы корневого элемента таблицы
     * @param params.instance - инстанс комопнента ScrollTable
     * @description Добавляемые классы:
     * - `'lib-scroll-table-sm'` - уменьшенная версия таблицы
     * - `'lib-scroll-table-lg'` - увеличенная версия таблицы
     * - `'lib-scroll-table-standart'` - стандартное представление таблицы
     * - `'lib-scroll-table-checkbox'` - включить ряд чекбоксов для выбора строк
     */
    root: ({ instance }: { instance: any }) => [
        'lib-scroll-table',
        {
            'lib-scroll-table-sm': instance.size === 'small' || !instance.size,
            'lib-scroll-table-lg': instance.size === 'large',
            'lib-scroll-table-standard': instance.size === 'standard',
            'lib-scroll-table-checkbox': !!instance.checkbox
        },
        instance.styleClass
    ],
    /**
     * Класс для всего p-table
     */
    container: 'table-container mt-2',

    /**
     * Обертка p-table c npx-infinityScroll 
     */
    scroll: 'scroll-container',


    /**
     * CSS-классы ячейки заголовка колонки (`<th>`)
     *
     * @param params.col - конфигурация колонки (TableHeader)
     *
     * Добавляемые классы:
     * - `table-header` — базовый класс
     * - `col.style` — пользовательский стиль/класс колонки
     * - `col.textAlign` — выравнивание текста
     */
    header: ({ col }: { col?: any }) => [
        'table-header',
        col?.style,
        col?.textAlign
    ],

    /**
     * Обертка чекбокса Выбрать Все
     */
    headerCheckbox: 'table-header-checkbox',

    body: ({ col }: { col?: any }) => [
        'table-body',
        col?.style,
        col?.textAlign,
        {
            'row-tooltip': !!col?.tooltip
        }
    ],

    bodyCheckbox: 'table-body-checkbox',

    row: ({ instance, row }: { instance: any; row: any }) => [
        {
            'row-checked': instance.isRowSelected?.(row),
            'row-active':
                instance.selectedRow === row && !instance.isRowSelected?.(row)
        }
    ],

    textTruncated: 'text-truncated',

    tdContainer: 'td-container'
};

@Injectable({ providedIn: 'root' })
export class ScrollTableStyle extends BaseStyle {
    override name = 'scrolltable';
    override classes = classes;
}
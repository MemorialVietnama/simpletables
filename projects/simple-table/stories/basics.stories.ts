import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular';
import { SimpleTable } from '../src/public-api';
import { COLUMNS, makeRows } from './mock-data';

const meta: Meta = {
  title: 'SimpleTable/Basics',
  component: SimpleTable,
  decorators: [moduleMetadata({ imports: [SimpleTable] })],
  args: { tableData: makeRows(20), tableColumns: COLUMNS, tableConfig: { height: 500 } },
};
export default meta;
type Story = StoryObj;

// ─────────────────────────────────────────────
//  Базовая таблица без дополнительных модулей
// ─────────────────────────────────────────────

/** Стандартная таблица с сортировкой, фильтрами и выбором строки */
export const Default: Story = {};

// ─────────────────────────────────────────────
//  Размеры
// ─────────────────────────────────────────────

/** Маленькая таблица с уменьшенными отступами */
export const Small: Story = {
  args: { tableConfig: { size: 'small', height: 300 } },
};

/** Стандартный размер (по умолчанию) */
export const Standard: Story = {
  args: { tableConfig: { size: 'standard', height: 300 } },
};

/** Большая таблица с увеличенными отступами */
export const Large: Story = {
  args: { tableConfig: { size: 'large', height: 300 } },
};

// ─────────────────────────────────────────────
//  Визуальные стили
// ─────────────────────────────────────────────

/** Таблица без разделительных линий */
export const NoGridlines: Story = {
  args: { tableConfig: { gridlines: false, height: 300 } },
};

/** Чередующаяся раскраска строк */
export const Striped: Story = {
  args: { tableConfig: { striped: true, height: 300 } },
};

/** Маленькая высота таблицы — данные прокручиваются */
export const CompactHeight: Story = {
  args: { tableData: makeRows(20), tableConfig: { height: 200, size: 'small' } },
};

// ─────────────────────────────────────────────
//  Состояния
// ─────────────────────────────────────────────

/** Таблица в состоянии загрузки */
export const Loading: Story = {
  args: { isTableLoading: true, tableConfig: { height: 300 } },
};

/** Пустая таблица — показывается сообщение */
export const Empty: Story = {
  args: { tableData: [], tableConfig: { height: 200, labels: { empty: 'Нет данных' } } },
};

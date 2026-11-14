import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular';
import { SimpleTable } from '../src/public-api';
import { COLUMNS, makeRows } from './mock-data';

const meta: Meta = {
  title: 'SimpleTable/Icons',
  component: SimpleTable,
  decorators: [moduleMetadata({ imports: [SimpleTable] })],
  args: { tableData: makeRows(10), tableColumns: COLUMNS, tableConfig: { height: 400 } },
};
export default meta;
type Story = StoryObj;

/** Иконки «да/нет» в boolean-колонке по умолчанию (pi-check / pi-times) */
export const Default: Story = {};

/** Свои иконки boolean: заменены через config.icons.yes / icons.no */
export const BooleanIcons: Story = {
  args: {
    tableConfig: {
      height: 400,
      icons: { yes: 'pi pi-check-circle', no: 'pi pi-minus-circle' },
    },
  },
};

/** Иконки сортировки: заменены все три состояния */
export const SortIcons: Story = {
  args: {
    tableConfig: {
      height: 400,
      icons: {
        sortNone: 'pi pi-arrow-down-arrow-up',
        sortAsc: 'pi pi-arrow-up',
        sortDesc: 'pi pi-arrow-down',
      },
    },
  },
};

/** Иконки в заголовках колонок: позиция по умолчанию — слева */
export const HeaderIconsLeft: Story = {
  args: {
    tableColumns: [
      { field: 'name', header: 'Номер', headerIcon: 'pi pi-hashtag', sortable: true },
      { field: 'amount', header: 'Сумма', headerIcon: 'pi pi-money-bill', type: 'number', align: 'right', sortable: true },
      { field: 'date', header: 'Дата', headerIcon: 'pi pi-calendar', type: 'date', sortable: true },
      { field: 'status', header: 'Статус', headerIcon: 'pi pi-flag', sortable: true },
    ],
  },
};

/** Иконки в заголовках справа: config.header.iconPosition = 'right' */
export const HeaderIconsRight: Story = {
  args: {
    tableColumns: [
      { field: 'name', header: 'Номер', headerIcon: 'pi pi-hashtag', sortable: true },
      { field: 'amount', header: 'Сумма', headerIcon: 'pi pi-money-bill', type: 'number', align: 'right', sortable: true },
      { field: 'date', header: 'Дата', headerIcon: 'pi pi-calendar', type: 'date', sortable: true },
    ],
    tableConfig: { height: 400, header: { iconPosition: 'right' } },
  },
};

/** Иконка группы в многоуровневой шапке */
export const GroupIcons: Story = {
  render: (args) => ({
    props: {
      ...args,
      groups: [
        { header: 'Реквизиты', icon: 'pi pi-file', columns: ['name'] },
        { header: 'Финансы', icon: 'pi pi-dollar', columns: ['amount', 'date'] },
        { header: 'Состояние', icon: 'pi pi-info-circle', columns: ['status'] },
      ],
    },
    template: `
      <lib-simple-table [tableData]="tableData" [tableColumns]="tableColumns" [headerGroups]="groups" [tableConfig]="tableConfig" />`,
  }),
};

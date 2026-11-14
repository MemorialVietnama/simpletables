import { moduleMetadata, type Meta, type StoryObj } from '@storybook/angular';
import { SimpleTable } from '../src/public-api';
import { COLUMNS, makeRows } from './mock-data';

const meta: Meta = {
  title: 'SimpleTable/Customization',
  component: SimpleTable,
  decorators: [moduleMetadata({ imports: [SimpleTable] })],
  args: { tableData: makeRows(20), tableColumns: COLUMNS },
};
export default meta;
type Story = StoryObj;

/** Замена классов любого слота целиком (Tailwind) + rowClass */
export const CustomClasses: Story = {
  args: {
    tableConfig: {
      height: 500,
      classes: {
        th: 'st-th bg-indigo-600 text-white',
        rowActive: 'st-row-active ring-2 ring-indigo-500',
      },
      rowClass: (row: { status: string }) => (row.status === 'CLOSED' ? 'custom-closed' : ''),
    },
  },
};

/** Кастомизация CSS-переменными */
export const CssVariables: Story = {
  args: { tableConfig: { height: 500 } },
  render: (args) => ({
    props: args,
    template: `
      <div style="--st-active:#fde68a; --st-cell-padding:1rem 1.25rem">
        <lib-simple-table [tableData]="tableData" [tableColumns]="tableColumns" [tableConfig]="tableConfig" />
      </div>`,
  }),
};

/** Свои подписи и иконки */
export const LabelsAndIcons: Story = {
  args: {
    tableData: [],
    tableConfig: {
      height: 300,
      labels: { refresh: 'Reload', empty: 'Nothing here', all: 'Any' },
      icons: { yes: 'pi pi-check-circle', no: 'pi pi-minus-circle' },
    },
  },
};

// ─────────────────────────────────────────────
//  Темы: theme.scss (default), theme-ocean.scss, theme-sunset.scss
// ─────────────────────────────────────────────

/** Базовая тема (`theme: 'default'`) */
export const ThemeDefault: Story = {
  args: { tableConfig: { height: 360, theme: 'default' } },
};

/** Тема Ocean: подключить `theme-ocean.css`, указать `theme: 'ocean'` */
export const ThemeOcean: Story = {
  args: { tableConfig: { height: 360, theme: 'ocean' } },
};

/** Тема Sunset: подключить `theme-sunset.css`, указать `theme: 'sunset'` */
export const ThemeSunset: Story = {
  args: { tableConfig: { height: 360, theme: 'sunset' } },
};

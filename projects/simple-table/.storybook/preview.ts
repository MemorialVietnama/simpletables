import { applicationConfig, type Preview } from '@storybook/angular';
import { provideSimpleTable } from '../src/public-api';

const preview: Preview = {
  decorators: [applicationConfig({ providers: [provideSimpleTable()] })],
  parameters: { layout: 'padded' },
  tags: ['autodocs'],
};
export default preview;

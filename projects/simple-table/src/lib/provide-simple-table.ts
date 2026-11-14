import { EnvironmentProviders, makeEnvironmentProviders } from '@angular/core';
import { provideAnimationsAsync } from '@angular/platform-browser/animations/async';
import Aura from '@primeuix/themes/aura';
import { providePrimeNG } from 'primeng/config';
import { DEFAULT_CONFIG, mergeConfig, SIMPLE_TABLE_DEFAULTS } from './simple-table.defaults';
import { DeepPartial, SimpleTableConfig } from './simple-table.types';

export interface ProvideSimpleTableOptions {
  /** Глобальные настройки для всех таблиц приложения */
  defaults?: DeepPartial<SimpleTableConfig>;
  /** Пресет темы PrimeNG (по умолчанию Aura) */
  preset?: any;
  /** Селектор тёмной темы; false — отключить (по умолчанию .app-dark) */
  darkModeSelector?: string | false;
}

/** Один провайдер: PrimeNG + тема + анимации + дефолты таблицы */
export function provideSimpleTable(options: ProvideSimpleTableOptions = {}): EnvironmentProviders {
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

import { chain, Rule, SchematicsException } from '@angular-devkit/schematics';
import {
  addDependency,
  addRootProvider,
  DependencyType,
  readWorkspace,
  updateWorkspace,
} from '@schematics/angular/utility';
import { posix } from 'node:path';
import { Schema } from './schema';

const PKG = '@youngv/simple-table';
const ICONS_CSS = 'node_modules/primeicons/primeicons.css';

/** Всё, что нужно таблице: PrimeNG, тема, иконки, Tailwind */
const DEPENDENCIES: [name: string, version: string, type: DependencyType][] = [
  ['primeng', '^20.0.0', DependencyType.Default],
  ['@primeuix/themes', '^1.2.0', DependencyType.Default],
  ['primeicons', '^7.0.0', DependencyType.Default],
  ['tailwindcss', '^4.1.0', DependencyType.Dev],
  ['@tailwindcss/postcss', '^4.1.0', DependencyType.Dev],
  ['postcss', '^8.5.0', DependencyType.Dev],
];

export default function (options: Schema): Rule {
  return async (tree) => {
    const workspace = await readWorkspace(tree);

    const projectName =
      options.project ??
      [...workspace.projects].find(([, p]) => p.extensions['projectType'] === 'application')?.[0];
    if (!projectName) {
      throw new SchematicsException('Не найден application-проект. Укажите его: ng add @youngv/simple-table --project=<name>');
    }

    const sourceRoot = workspace.projects.get(projectName)?.sourceRoot ?? 'src';
    const styleFile = `${sourceRoot}/simple-table.css`;
    const libPath = posix.relative(sourceRoot, `node_modules/${PKG}`);

    return chain([
      // 1. Пакеты (установка запустится автоматически в конце)
      ...DEPENDENCIES.map(([name, version, type]) => addDependency(name, version, { type })),

      // 2. PostCSS для Tailwind v4 (Angular подхватывает .postcssrc.json сам)
      (host) => {
        if (!host.exists('.postcssrc.json')) {
          host.create('.postcssrc.json', JSON.stringify({ plugins: { '@tailwindcss/postcss': {} } }, null, 2) + '\n');
        }
      },

      // 3. Файл стилей: Tailwind + тема библиотеки + @source, чтобы Tailwind видел классы либы
      //    (primeicons.css подключаем отдельно, в angular.json: Tailwind ломает пути к шрифтам при @import)
      (host) => {
        if (host.exists(styleFile)) return;
        host.create(
          styleFile,
          [
            '@import "tailwindcss";',
            `@import "${libPath}/styles/theme.css";`,
            `@source "${libPath}";`,
            '',
          ].join('\n'),
        );
      },

      // 4. Регистрируем файл в angular.json
      updateWorkspace((ws) => {
        const build = ws.projects.get(projectName)?.targets.get('build');
        if (!build) return;
        const opts = (build.options ??= {});
        const styles = (opts['styles'] as string[] | undefined) ?? [];
        const missing = [ICONS_CSS, styleFile].filter((f) => !styles.includes(f));
        if (missing.length) opts['styles'] = [...styles, ...missing];
      }),

      // 5. provideSimpleTable() в app.config.ts (PrimeNG, тема, анимации, дефолты)
      addRootProvider(projectName, ({ code, external }) => code`${external('provideSimpleTable', PKG)}()`),
    ]);
  };
}

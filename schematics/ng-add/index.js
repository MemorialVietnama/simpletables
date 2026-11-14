"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = default_1;
const schematics_1 = require("@angular-devkit/schematics");
const utility_1 = require("@schematics/angular/utility");
const node_path_1 = require("node:path");
const PKG = '@youngv/simple-table';
const ICONS_CSS = 'node_modules/primeicons/primeicons.css';
/** Всё, что нужно таблице: PrimeNG, тема, иконки, Tailwind */
const DEPENDENCIES = [
    ['primeng', '^20.0.0', utility_1.DependencyType.Default],
    ['@primeuix/themes', '^1.2.0', utility_1.DependencyType.Default],
    ['primeicons', '^7.0.0', utility_1.DependencyType.Default],
    ['tailwindcss', '^4.1.0', utility_1.DependencyType.Dev],
    ['@tailwindcss/postcss', '^4.1.0', utility_1.DependencyType.Dev],
    ['postcss', '^8.5.0', utility_1.DependencyType.Dev],
];
function default_1(options) {
    return async (tree) => {
        const workspace = await (0, utility_1.readWorkspace)(tree);
        const projectName = options.project ??
            [...workspace.projects].find(([, p]) => p.extensions['projectType'] === 'application')?.[0];
        if (!projectName) {
            throw new schematics_1.SchematicsException('Не найден application-проект. Укажите его: ng add @youngv/simple-table --project=<name>');
        }
        const sourceRoot = workspace.projects.get(projectName)?.sourceRoot ?? 'src';
        const styleFile = `${sourceRoot}/simple-table.css`;
        const libPath = node_path_1.posix.relative(sourceRoot, `node_modules/${PKG}`);
        return (0, schematics_1.chain)([
            // 1. Пакеты (установка запустится автоматически в конце)
            ...DEPENDENCIES.map(([name, version, type]) => (0, utility_1.addDependency)(name, version, { type })),
            // 2. PostCSS для Tailwind v4 (Angular подхватывает .postcssrc.json сам)
            (host) => {
                if (!host.exists('.postcssrc.json')) {
                    host.create('.postcssrc.json', JSON.stringify({ plugins: { '@tailwindcss/postcss': {} } }, null, 2) + '\n');
                }
            },
            // 3. Файл стилей: Tailwind + тема библиотеки + @source, чтобы Tailwind видел классы либы
            //    (primeicons.css подключаем отдельно, в angular.json: Tailwind ломает пути к шрифтам при @import)
            (host) => {
                if (host.exists(styleFile))
                    return;
                host.create(styleFile, [
                    '@import "tailwindcss";',
                    `@import "${libPath}/styles/theme.css";`,
                    `@source "${libPath}";`,
                    '',
                ].join('\n'));
            },
            // 4. Регистрируем файл в angular.json
            (0, utility_1.updateWorkspace)((ws) => {
                const build = ws.projects.get(projectName)?.targets.get('build');
                if (!build)
                    return;
                const opts = (build.options ??= {});
                const styles = opts['styles'] ?? [];
                const missing = [ICONS_CSS, styleFile].filter((f) => !styles.includes(f));
                if (missing.length)
                    opts['styles'] = [...styles, ...missing];
            }),
            // 5. provideSimpleTable() в app.config.ts (PrimeNG, тема, анимации, дефолты)
            (0, utility_1.addRootProvider)(projectName, ({ code, external }) => code `${external('provideSimpleTable', PKG)}()`),
        ]);
    };
}

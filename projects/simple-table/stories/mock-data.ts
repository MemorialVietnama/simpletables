// ============================================================
//  MOCK DATA — разнообразные данные для всех сторис
// ============================================================

import type { TableButton } from '../src/public-api';

// --- Person / PEOPLE_COLUMNS (для Basics) ---

export interface Person {
  id: number;
  name: string;
  surname: string;
  role: 'manager' | 'analyst' | 'developer' | 'designer' | 'qa';
  department: 'sales' | 'finance' | 'it' | 'hr';
  salary: number;
  bonus: number;
  email: string;
  phone: string;
  status: 'active' | 'vacation' | 'remote' | 'inactive';
  startDate: string;
  rating: number;
  tasksDone: number;
  tasksTotal: number;
  isApproved: boolean;
  notes: string;
}

const ROLES = [
  { label: 'Менеджер', value: 'manager' },
  { label: 'Аналитик', value: 'analyst' },
  { label: 'Разработчик', value: 'developer' },
  { label: 'Дизайнер', value: 'designer' },
  { label: 'Тестировщик', value: 'qa' },
];

const DEPARTMENTS = [
  { label: 'Продажи', value: 'sales' },
  { label: 'Финансы', value: 'finance' },
  { label: 'IT', value: 'it' },
  { label: 'HR', value: 'hr' },
];

const STATUSES = [
  { label: 'Активен', value: 'active' },
  { label: 'В отпуске', value: 'vacation' },
  { label: 'Удалённо', value: 'remote' },
  { label: 'Неактивен', value: 'inactive' },
];

const NAMES = ['Анна', 'Борис', 'Вера', 'Григорий', 'Дарья', 'Евгений', 'Жанна', 'Захар', 'Ирина', 'Кирилл'];
const SURNAMES = ['Иванов', 'Петрова', 'Сидоров', 'Козлов', 'Новикова', 'Фёдоров', 'Морозова', 'Волков', 'Алексеев', 'Лебедев'];

export function makePeople(count = 12): Person[] {
  return Array.from({ length: count }, (_, i) => {
    const n = i + 1;
    const name = NAMES[i % NAMES.length];
    const surname = SURNAMES[i % SURNAMES.length];
    const d = new Date(2024, (n % 12), (n % 28) + 1);
    return {
      id: n,
      name,
      surname,
      role: ['manager','analyst','developer','designer','qa'][i % 5] as Person['role'],
      department: ['sales','finance','it','hr'][i % 4] as Person['department'],
      salary: 50000 + n * 10000,
      bonus: Math.floor(Math.random() * 20000),
      email: `${name.toLowerCase()}@company.ru`,
      phone: `+7 (9${String(n).padStart(9, '0')})`,
      status: ['active','vacation','remote','inactive'][i % 4] as Person['status'],
      startDate: `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`,
      rating: Math.round((3 + Math.random() * 2) * 10) / 10,
      tasksDone: Math.floor(Math.random() * 200),
      tasksTotal: 250,
      isApproved: n % 3 !== 0,
      notes: n % 2 === 0
        ? 'Отличный сотрудник, регулярно перевыполняет план, готов к повышению'
        : 'Нужно уделить внимание обучению новым инструментам',
    };
  });
}

export const PEOPLE_COLUMNS = [
  { field: 'name',       header: 'Имя',          sortable: true },
  { field: 'surname',    header: 'Фамилия',      sortable: true },
  { field: 'role',       header: 'Должность',    sortable: true, filter: 'select', options: ROLES },
  { field: 'department', header: 'Отдел',        sortable: true, filter: 'select', options: DEPARTMENTS },
  { field: 'salary',     header: 'Оклад',        type: 'currency', align: 'right', currency: 'RUB', sortable: true },
  { field: 'bonus',      header: 'Бонус',        type: 'currency', align: 'right', currency: 'RUB', sortable: true },
  { field: 'status',     header: 'Статус',       filter: 'select', options: STATUSES },
  { field: 'startDate',  header: 'Дата приёма',  type: 'date', sortable: true, filter: 'date' },
  { field: 'rating',     header: 'Рейтинг',      type: 'number', align: 'right' },
  { field: 'isApproved', header: 'Одобрен',      type: 'boolean', trueValue: true, align: 'center' },
  { field: 'notes',      header: 'Заметка',      tooltip: 'bubble' },
];

// --- Contract / COLUMNS / makeRows (для Modules, Customization, E2E) ---

export interface Contract {
  id: number;
  name: string;
  amount: number;
  date: string;
  status: 'ACTIVE' | 'CLOSED' | 'PENDING';
  signed: 'YES' | 'NO';
  comment: string;
  details: string;
}

export function makeRows(count = 20, offset = 0): Contract[] {
  return Array.from({ length: count }, (_, i) => {
    const n = offset + i + 1;
    const padded = String(n).padStart(3, '0');
    const long = `Это очень длинный комментарий, который не помещается в ячейку таблицы и потому обрезается с многоточием`;
    return {
      id: n,
      name: `Договор ${padded}`,
      amount: n * 50000,
      date: `2025-01-${String(Math.min(n, 28)).padStart(2, '0')}`,
      status: n % 2 === 0 ? 'ACTIVE' : 'CLOSED',
      signed: n % 3 === 0 ? 'NO' : 'YES',
      comment: i % 3 === 0 ? 'Коротко' : long,
      details: i % 3 === 0 ? 'Коротко' : long,
    };
  });
}

export const COLUMNS = [
  { field: 'name',       header: 'Номер',        sortable: true, filter: 'text' },
  { field: 'amount',     header: 'Сумма',        type: 'number', align: 'right', sortable: true, filter: 'number' },
  { field: 'date',       header: 'Дата',         type: 'date', sortable: true, filter: 'date' },
  { field: 'status',     header: 'Статус',       sortable: true, filter: 'select', options: [
    { label: 'Активен', value: 'ACTIVE' },
    { label: 'Закрыт', value: 'CLOSED' },
    { label: 'На проверке', value: 'PENDING' },
  ]},
  { field: 'signed',     header: 'Подписан',     type: 'boolean', trueValue: 'YES', align: 'center' },
];

/** Один столбец для компактных сторис модулей */
export const ONE_COLUMN = {
  plain: { field: 'name', header: 'Номер' },
  sort: { field: 'name', header: 'Номер', sortable: true },
  filter: { field: 'name', header: 'Номер', sortable: true, filter: 'text' as const },
};

export const BUTTONS: TableButton<Contract>[] = [
  {
    key: 'open',
    label: 'Открыть',
    icon: 'pi pi-folder-open',
    requires: 'one',
    command: (s) => ((window as any).__last = { key: 'open', count: s.length }),
  },
  {
    key: 'print',
    label: 'Печать',
    icon: 'pi pi-print',
    requires: 'any',
    command: (s) => ((window as any).__last = { key: 'print', count: s.length }),
  },
  {
    key: 'export',
    label: 'Экспорт',
    icon: 'pi pi-download',
    requires: 'none',
    command: () => ((window as any).__last = { key: 'export' }),
  },
  {
    key: 'upload',
    label: 'Загрузить',
    icon: 'pi pi-upload',
    requires: 'none',
    command: () => ((window as any).__last = { key: 'upload', count: 0 }),
  },
];

export const TOOLTIP_COLUMNS = [
  { field: 'name', header: 'Номер', sortable: true },
  { field: 'amount', header: 'Сумма', type: 'number', align: 'right' },
  { field: 'comment', header: 'Комментарий', tooltip: 'bubble' as const },
  { field: 'details', header: 'Детали', tooltip: 'dialog' as const },
];

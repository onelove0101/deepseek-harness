/** Notes panel copy. */
export const en = {
  'sidebar.title': 'Notes',
  'kind.note': 'Notes',
  'kind.sticky': 'Sticky notes',
  'filter.all': 'All',
  'heading.sticky': 'Sticky note wall',
  'heading.new.note': 'New note',
  'heading.new.sticky': 'New sticky note',
  'heading.edit.note': 'Edit note',
  'heading.edit.sticky': 'Edit sticky note',
  'count.all': '{count} items',
  'count.matching': '{count} matches',
  'action.back': 'Back',
  'action.new': '＋ New',
  'action.cancel': 'Cancel',
  'action.save': 'Save',
  'action.delete': 'Delete',
  'action.confirmDelete': 'Confirm delete',
  'field.title': 'Title',
  'field.content': 'Write something…',
  'field.search': 'Search…',
  'hint.save': '⌘/Ctrl + Enter to save',
  'untitled': 'Untitled',
  'empty.search': 'No matching items',
  'empty.wall': 'The wall is empty. Add your first note.',
  'color.yellow': 'Lemon yellow',
  'color.pink': 'Blossom pink',
  'color.blue': 'Sky blue',
  'color.green': 'Mint green',
  'color.purple': 'Lavender',
  'color.orange': 'Warm orange',
} satisfies Record<string, string>

/** Keys in the notes namespace. */
export type NotesKey = keyof typeof en

/** Simplified Chinese copy. */
export const zh = {
  'sidebar.title': '笔记',
  'kind.note': '笔记',
  'kind.sticky': '便签',
  'filter.all': '全部',
  'heading.sticky': '便签墙',
  'heading.new.note': '新建笔记',
  'heading.new.sticky': '新建便签',
  'heading.edit.note': '编辑笔记',
  'heading.edit.sticky': '编辑便签',
  'count.all': '{count} 条',
  'count.matching': '{count} 条匹配',
  'action.back': '返回',
  'action.new': '＋ 新建',
  'action.cancel': '取消',
  'action.save': '保存',
  'action.delete': '删除',
  'action.confirmDelete': '确认删除',
  'field.title': '标题',
  'field.content': '写点什么…',
  'field.search': '搜索…',
  'hint.save': '⌘/Ctrl + Enter 保存',
  'untitled': '无标题',
  'empty.search': '没有匹配的内容',
  'empty.wall': '墙上还空着，贴上第一张吧。',
  'color.yellow': '柠檬黄',
  'color.pink': '樱花粉',
  'color.blue': '天空蓝',
  'color.green': '薄荷绿',
  'color.purple': '薰衣草',
  'color.orange': '暖橙',
} satisfies Record<NotesKey, string>

/** English fallback for the Japanese locale. */
export const ja = en

/** Spanish copy. */
export const es = {
  'sidebar.title': 'Notas', 'kind.note': 'Notas', 'kind.sticky': 'Notas adhesivas', 'filter.all': 'Todas',
  'heading.sticky': 'Muro de notas adhesivas', 'heading.new.note': 'Nueva nota', 'heading.new.sticky': 'Nueva nota adhesiva',
  'heading.edit.note': 'Editar nota', 'heading.edit.sticky': 'Editar nota adhesiva',
  'count.all': '{count} elementos', 'count.matching': '{count} coincidencias',
  'action.back': 'Volver', 'action.new': '＋ Nueva', 'action.cancel': 'Cancelar', 'action.save': 'Guardar',
  'action.delete': 'Eliminar', 'action.confirmDelete': 'Confirmar eliminación',
  'field.title': 'Título', 'field.content': 'Escribe algo…', 'field.search': 'Buscar…', 'hint.save': '⌘/Ctrl + Enter para guardar',
  'untitled': 'Sin título', 'empty.search': 'No hay coincidencias', 'empty.wall': 'El muro está vacío. Añade tu primera nota.',
  'color.yellow': 'Amarillo limón', 'color.pink': 'Rosa flor', 'color.blue': 'Azul cielo', 'color.green': 'Verde menta',
  'color.purple': 'Lavanda', 'color.orange': 'Naranja cálido',
} satisfies Record<NotesKey, string>

/** French copy. */
export const fr = {
  'sidebar.title': 'Notes', 'kind.note': 'Notes', 'kind.sticky': 'Notes adhésives', 'filter.all': 'Toutes',
  'heading.sticky': 'Mur de notes adhésives', 'heading.new.note': 'Nouvelle note', 'heading.new.sticky': 'Nouvelle note adhésive',
  'heading.edit.note': 'Modifier la note', 'heading.edit.sticky': 'Modifier la note adhésive',
  'count.all': '{count} éléments', 'count.matching': '{count} résultats',
  'action.back': 'Retour', 'action.new': '＋ Nouvelle', 'action.cancel': 'Annuler', 'action.save': 'Enregistrer',
  'action.delete': 'Supprimer', 'action.confirmDelete': 'Confirmer la suppression',
  'field.title': 'Titre', 'field.content': 'Écrivez quelque chose…', 'field.search': 'Rechercher…', 'hint.save': '⌘/Ctrl + Entrée pour enregistrer',
  'untitled': 'Sans titre', 'empty.search': 'Aucun résultat', 'empty.wall': 'Le mur est vide. Ajoutez votre première note.',
  'color.yellow': 'Jaune citron', 'color.pink': 'Rose fleur', 'color.blue': 'Bleu ciel', 'color.green': 'Vert menthe',
  'color.purple': 'Lavande', 'color.orange': 'Orange chaud',
} satisfies Record<NotesKey, string>

/** German copy. */
export const de = {
  'sidebar.title': 'Notizen', 'kind.note': 'Notizen', 'kind.sticky': 'Haftnotizen', 'filter.all': 'Alle',
  'heading.sticky': 'Haftnotizwand', 'heading.new.note': 'Neue Notiz', 'heading.new.sticky': 'Neue Haftnotiz',
  'heading.edit.note': 'Notiz bearbeiten', 'heading.edit.sticky': 'Haftnotiz bearbeiten',
  'count.all': '{count} Einträge', 'count.matching': '{count} Treffer',
  'action.back': 'Zurück', 'action.new': '＋ Neu', 'action.cancel': 'Abbrechen', 'action.save': 'Speichern',
  'action.delete': 'Löschen', 'action.confirmDelete': 'Löschen bestätigen',
  'field.title': 'Titel', 'field.content': 'Schreibe etwas…', 'field.search': 'Suchen…', 'hint.save': '⌘/Strg + Enter zum Speichern',
  'untitled': 'Ohne Titel', 'empty.search': 'Keine Treffer', 'empty.wall': 'Die Wand ist leer. Füge deine erste Notiz hinzu.',
  'color.yellow': 'Zitronengelb', 'color.pink': 'Blütenrosa', 'color.blue': 'Himmelblau', 'color.green': 'Mintgrün',
  'color.purple': 'Lavendel', 'color.orange': 'Warmes Orange',
} satisfies Record<NotesKey, string>

/** Russian copy. */
export const ru = {
  'sidebar.title': 'Заметки', 'kind.note': 'Заметки', 'kind.sticky': 'Стикеры', 'filter.all': 'Все',
  'heading.sticky': 'Доска стикеров', 'heading.new.note': 'Новая заметка', 'heading.new.sticky': 'Новый стикер',
  'heading.edit.note': 'Изменить заметку', 'heading.edit.sticky': 'Изменить стикер',
  'count.all': '{count} записей', 'count.matching': '{count} совпадений',
  'action.back': 'Назад', 'action.new': '＋ Создать', 'action.cancel': 'Отмена', 'action.save': 'Сохранить',
  'action.delete': 'Удалить', 'action.confirmDelete': 'Подтвердить удаление',
  'field.title': 'Заголовок', 'field.content': 'Напишите что-нибудь…', 'field.search': 'Поиск…', 'hint.save': '⌘/Ctrl + Enter для сохранения',
  'untitled': 'Без названия', 'empty.search': 'Совпадений нет', 'empty.wall': 'Доска пуста. Добавьте первую заметку.',
  'color.yellow': 'Лимонный', 'color.pink': 'Розовый', 'color.blue': 'Небесно-голубой', 'color.green': 'Мятный',
  'color.purple': 'Лавандовый', 'color.orange': 'Тёплый оранжевый',
} satisfies Record<NotesKey, string>

/** Portuguese copy. */
export const pt = {
  'sidebar.title': 'Notas', 'kind.note': 'Notas', 'kind.sticky': 'Notas adesivas', 'filter.all': 'Todas',
  'heading.sticky': 'Mural de notas adesivas', 'heading.new.note': 'Nova nota', 'heading.new.sticky': 'Nova nota adesiva',
  'heading.edit.note': 'Editar nota', 'heading.edit.sticky': 'Editar nota adesiva',
  'count.all': '{count} itens', 'count.matching': '{count} resultados',
  'action.back': 'Voltar', 'action.new': '＋ Nova', 'action.cancel': 'Cancelar', 'action.save': 'Salvar',
  'action.delete': 'Excluir', 'action.confirmDelete': 'Confirmar exclusão',
  'field.title': 'Título', 'field.content': 'Escreva algo…', 'field.search': 'Pesquisar…', 'hint.save': '⌘/Ctrl + Enter para salvar',
  'untitled': 'Sem título', 'empty.search': 'Nenhum resultado', 'empty.wall': 'O mural está vazio. Adicione sua primeira nota.',
  'color.yellow': 'Amarelo-limão', 'color.pink': 'Rosa flor', 'color.blue': 'Azul-céu', 'color.green': 'Verde-menta',
  'color.purple': 'Lavanda', 'color.orange': 'Laranja quente',
} satisfies Record<NotesKey, string>

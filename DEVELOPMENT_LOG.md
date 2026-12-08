# DEVELOPMENT_LOG — design-guard

### [2026-12-08] - Первая версия открытого репозитория

#### Что сделано
- Плагин Claude Code `design-guard` собран из спайка «Страж дизайн-системы» (`../design-guardian-spike/`, итерации 1–3).
- Навык `design-review` обобщён для любых проектов. Он собирает папку случая `.design-review/<время>/`: diff, описание PR, скриншоты, эталоны, `feedback.md`. Ревью выдаёт три вида находок; принятые и отклонённые замечания сохраняются для калибровки.
- Скрипт съёмки переписан на Playwright, проверен на двух сборках блога. Он скрывает fixed-оверлеи, но оставляет fixed-шапку, догружает lazy-картинки, длинные страницы снимает частями, пишет горизонтальное переполнение.
- Навык `design-md` и шаблон DESIGN.md.
- Примеры (3 случая и контроль) с вырезками скриншотов, README на английском и русском, MIT.

#### Изменённые файлы
- `.claude-plugin/plugin.json`, `.claude-plugin/marketplace.json` — манифесты (проходят `claude plugin validate`)
- `skills/design-review/SKILL.md`, `skills/design-review/scripts/capture.mjs`
- `skills/design-md/SKILL.md`, `skills/design-md/templates/DESIGN.template.md`
- `examples/README.md`, `examples/img/*.jpg`, `README.md`, `README.ru.md`, `LICENSE`, `CHANGELOG.md`, `package.json`

#### Тестирование
- [x] `claude plugin validate .` и `claude plugin validate .claude-plugin/plugin.json`
- [x] `capture.mjs` на сборках `/about/` и `/skills/` (части, оверлеи, lazy-картинки)
- [x] Два сквозных прогона навыка субагентом на случае D (коммит 8ba797c блога). Первый поймал дубль дайджеста, второй — «пляшущие» строки; каждый раз одна из двух правок. По итогам первого добавлены чек-лист визуальных дефектов, `zoom.mjs` и читаемая нарезка страниц; разброс между прогонами описан в examples
- [x] `zoom.mjs` и новая нарезка на сборке главной
- [x] Установка через `/plugin marketplace add Sergei-thinker/design-guard` + `/plugin install` (08.12, в Claude Code Сергея): оба навыка видны, скрипт из установленной копии снимает страницы

#### Статус
✅ Опубликовано 08.12: https://github.com/Sergei-thinker/design-guard (публичный). Установка проверена; 0.1.1 — недоступный адрес больше не роняет съёмку.

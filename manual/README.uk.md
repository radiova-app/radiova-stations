# Ручний шар станцій

Manual-файли є постійними source data. Generated файли в `playlists/`, `defaults/` і `generated/` можуть бути перезаписані імпортером, тому їх не можна редагувати як механізм збереження ручних змін.

`manual/stations.json` зберігає станції, aliases, мови, країни, теги, нотатки й один або кілька endpoint. Додавайте кілька endpoint для однієї станції, якщо це різні потоки: MP3, AAC, HLS, backup CDN URL або різні bitrates.

`manual/defaults.json` керує входженням до default packages. `requiredStationIds` мають бути опубліковані, якщо станція enabled і має publishable endpoint. `preferredStationIds` сортуються перед звичайними автоматичними записами. `maximumStations` обмежує станції, а не endpoint.

Щоб додати станцію, створіть стабільний `id`, задайте language codes, наприклад `uk`, `en` або `de`, додайте endpoints зі стабільними endpoint IDs і запустіть dry-run. Тимчасово несправні manual endpoints лишаються в `manual/stations.json`; rejected endpoints не публікуються до повторної успішної валідації. Для retirement використовуйте `enabled: false` або `disabled: true`, не видаляйте історію.

Duplicate station IDs, endpoint IDs, unknown default station IDs і duplicate canonical URLs у межах однієї manual station завершують validation помилкою. Застосунки читають public catalog, але не записують назад у GitHub.

Приклад BBN/BBS: фактичні дані вказують на BBN Radio, не BBS. BBN Radio English належить `en`; BBN Radio German належить `de`. Spanish і Portuguese BBN services знайдені в upstream, але в репозиторії немає active `es` або `pt` default package, тому вони задокументовані як discovered and not included, а не додані в неправильні locale.

Команди наведені в `manual/README.en.md`.

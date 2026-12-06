# Quiz Trainer — Оқу тренажері

Интерактивный тест-тренажёр для подготовки к экзаменам с поддержкой нескольких предметов, режимом работы над ошибками, базой вопросов/SQL-задач и экспортом автономного однофайлового `.html`.

## Публикация на GitHub Pages

Проект полностью статический и готов к публикации на GitHub Pages (как для корневого домена `https://<username>.github.io/`, так и для репозитория вида `https://<username>.github.io/<repo-name>/`).

### Автоматический деплой через GitHub Actions (рекомендуется)

1. Загрузите код в репозиторий GitHub (в ветку `main` или `master`).
2. Откройте на GitHub **Settings → Pages**.
3. В разделе **Build and deployment → Source** выберите **GitHub Actions**.
4. Workflow `.github/workflows/deploy.yml` автоматически соберёт `dist/` и опубликует сайт. При необходимости его можно запустить вручную во вкладке **Actions → Deploy to GitHub Pages → Run workflow**.

### Локальная сборка

```bash
npm install
npm run build
```

Готовые статические файлы появятся в папке `dist/`.

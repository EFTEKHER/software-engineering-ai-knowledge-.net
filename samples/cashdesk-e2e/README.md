# Browser tests of the cash desk

Playwright tests for `../cashdesk`, ordered by risk (see PLAN.md). Explained: https://dotnet-mastery.vercel.app/#learn/e2e

```bash
npm install && npx playwright install chromium
npm test && npm run report
npx playwright show-report
```

The workflow in `.github/workflows` is an example. In your own repository it belongs into the top folder.

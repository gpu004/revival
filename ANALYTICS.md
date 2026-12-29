# How is the Revival website doing?

Ask your agent:

> How is the Revival website doing?

## For the agent

Run these with the `posthog` MCP server's `execute-sql` tool, in project `548763`. They are read-only. The project is shared by several sites, so keep the `$host` filter.

Visitors and page views:

```sql
SELECT
    uniq(person_id) AS visitors,
    count() AS pageviews
FROM events
WHERE event = '$pageview'
  AND properties.$host = 'tushar-revival.pages.dev'
  AND NOT properties.$virt_is_bot
  AND timestamp >= now() - INTERVAL 30 DAY
```

Top links:

```sql
SELECT
    properties.link AS link,
    count() AS opens
FROM events
WHERE event = 'link_opened'
  AND properties.$host = 'tushar-revival.pages.dev'
  AND NOT properties.$virt_is_bot
  AND timestamp >= now() - INTERVAL 30 DAY
GROUP BY link
ORDER BY opens DESC
LIMIT 5
```

Answer in this form, then stop:

> **Last 30 days:** X visitors, Y page views.
> **Top links:** github A, tushar B, ariya/phantomjs C

Good to know:

- `github` is this project's repo and `tushar` is the personal site. Names like `ariya/phantomjs` are tested projects.
- Each browser counts as one visitor. Browsers where the owner opened `/?me` are not counted until they open `/?me=off`.
- Only the production address is counted, not local copies or preview deployments. The 404 page is not counted.
- If a query fails, say so. Do not report it as zero.

## The code

`public/analytics.js` does everything. `public/posthog.js` is an unchanged copy of `dist/module.no-external.js` from `posthog-js` 1.467.5, without its source map line.

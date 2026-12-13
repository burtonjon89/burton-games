# burton-games
## Update notices
`updates.js` shows an "updated, Reload" bar when a newer `version.json` is live, a What's new card once after an update,
and lets a device turn on "Game Room updated" notifications (🔔 chip). To release something worth announcing:
bump `v` and the notes in `version.json`, `data-v` on the `updates.js` script tag in `index.html`, and the cache name in `sw.js`.
After merge, the **Announce update** Action waits for Pages and calls the `app-updates` Supabase function
(source in burtonjon89/shopping-list `supabase/functions/app-updates`), which sends each version once.

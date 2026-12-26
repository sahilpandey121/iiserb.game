# A clean first deployment

Use a new **private GitHub repository**, a **new Vercel project** and a **new hosted PostgreSQL database** that supports verified TLS. The preconfigured app expects one HTTPS origin at the root path. The access code protects the game even when the sign-in page is public.

## 1. Establish a clean source history

Extract the archive outside any old project. Keep the ZIP outside the new folder. Open the folder containing package.json. Check the directory and run `git rev-parse --show-toplevel`. A fresh folder outside a repo should report that it is not a Git repository. If it points to an older parent, move the new folder out of that tree. Leave the old directory intact.

Run the local checks from README.md. In the fresh folder, create a local main branch, stage the specific paths below and inspect the index.

```powershell
git init -b main
git add .gitignore .gitattributes .vercelignore .env.example README.md CODEX_START.md package.json package-lock.json vercel.json src api scripts tests docs
git diff --cached --name-only
npm run repo:check
git commit -m "Start private Campus Drive Bhouri playtest"
```

Use GitHub CLI when signed in, or create an empty private repository in GitHub. Use a unique new name if the suggested one already exists. Check that there are no existing remotes before connecting. The private flag in package.json only prevents accidental npm publication.

```powershell
git remote -v
gh repo create campus-drive-bhouri-private --private --source=. --remote=origin
gh repo view --json nameWithOwner,visibility,url
```

Confirm the intended owner and **PRIVATE** visibility before running `git push -u origin main`. Restrict collaborators, enable two-factor authentication on all provider accounts and keep the repository private. Never enable GitHub Pages for this repository. Keep test screenshots, raw HTML backups, generated folders, other games and credential files out of Git. Review staged changes as well as the automated checks.

## 2. Create a separate database

Use a new project or database in a region near the Vercel function. Choose a managed PostgreSQL instance with a publicly trusted TLS certificate and a pooled connection string suitable for serverless functions. The server enforces certificate validation. Do not disable it. A pooled endpoint that supports transactions is required for normal use.

Run the schema migration once with a database owner credential in a temporary, private local environment. The command only creates the two project tables and an index when absent. For example, in PowerShell 7, enter the migration connection string into a masked input. The command history will contain only the variable name.

```powershell
$env:DATABASE_URL = Read-Host "Migration connection string" -MaskInput
try { npm run migrate } finally { Remove-Item Env:DATABASE_URL }
```

Use a dedicated non-owner runtime role. For example, after creating a login role called cd_runtime through the database provider, use the database owner's SQL console to grant access in a dedicated database with the default public schema.

```sql
GRANT USAGE ON SCHEMA public TO cd_runtime;
GRANT SELECT, INSERT, UPDATE ON public.cd_accounts TO cd_runtime;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.cd_limits TO cd_runtime;
```

Use the runtime connection string for Vercel. Keep the migration credential outside the deployment. Confirm your provider's access settings prevent public table reads or writes, including through any automatic data API. Back up the database before future schema changes.

## 3. Configure the new Vercel project

Import only the new private GitHub repository. Choose **Other**, the repository root and **Node.js 24.x**. Keep the checked-in vercel.json settings. Connect only this new project to main. The public output directory is dist. The protected folder is bundled privately with api/game.js. Do not upload the repo root or protected directory as a static website. No separate public CDN is needed.

Enable Vercel Authentication with Standard Protection for previews and generated deployment URLs. If the plan allows and every invited tester has project access, protecting the production domain as well adds a separate provider sign-in. In that case the anonymous release checker cannot run without provider authentication. Keep the application access codes enabled.

Create the new project first to learn its permanent production domain. An unconfigured release denies game access. Set these variables under **Production** only, mark private values sensitive where available and redeploy. Keep previews isolated from the production database. This release deliberately accepts a single configured origin.

| Variable | Value |
| --- | --- |
| APP_ORIGIN | The exact production HTTPS origin, such as https://your-new-project.vercel.app, without a slash at the end |
| DATABASE_URL | The new database runtime role's pooled PostgreSQL connection string |
| PLAYER_HASHES | Comma-separated lowercase hashes printed by the invite tool. No raw codes or quotation marks |

Generate a separate code for each person using `npm run invite` in a private local terminal. The first value is the player's reusable secret. Give it only to that player privately. The second value is the hash for PLAYER_HASHES. Keep a private record of which hash belongs to which player. A shared code means a shared wallet and only the most recent login stays active. To revoke a code, remove its hash and redeploy. Existing downloaded bytes cannot be reclaimed. A completely new invite creates a separate wallet.

## 4. Verify before inviting anyone

Create one dedicated temporary invite for testing. Make sure its hash is present in the active production deployment. In a clean checkout of the exact same commit, build and run the release checker with the final domain. Use a private PowerShell 7 session. The verification account signs out at the end.

```powershell
npm run build:secure
$env:APP_ORIGIN = Read-Host "Exact new production origin"
$env:TEST_PLAYER_CODE = Read-Host "Temporary test player code" -MaskInput
try { npm run verify:live } finally { Remove-Item Env:TEST_PLAYER_CODE }
```

The checker confirms a sign-in page, access denial before login, the secure session cookie, no-store responses, exact asset hashes, account data and refusal after logout. Use the same commit, lockfile and line endings. Check the Vercel function logs if the server returns 503. Inspect configuration and database permissions without logging credentials. A 403 usually means the browser origin or hostname differs from APP_ORIGIN.

Open the new site in a private browser window. Confirm the game stays locked until login. Play a complete ride, buy a drink, sign out and sign back in. Verify the balance. Check an actual phone, keyboard, audio, traffic and sustained frame rate before calling this release stable. Remove the temporary hash while retaining at least one valid owner hash. Redeploy and verify that the retired code fails and the owner can sign in. Recheck access whenever a domain changes.

## 5. Subsequent updates and rollback

Edit src, keep the generated folders disposable, run the checks and review a focused Git diff. Push reviewed changes to the new private repo. The Vercel build automatically runs the compilation and server checks. Run the browser checks separately. For rollback, use a known-good revision of this private project with compatible database schema and the current access list. Old deployments may have stale credentials or invite lists.

The old site and old repository have separate access controls. A fresh deployment does not remove the earlier public HTML, old preview URLs, Git history, forks or copies already downloaded. Inventory those separately. Decide when to restrict the old versions after checking the new one. If old code contained real credentials, rotate them at the provider.

## Security limits

- The server checks the session, command shape, account revision, activity ID, timing, target, transport and available balance. It recalculates sports hits from submitted shot timing. The browser still supplies movement and timing. This is insufficient for cash rewards or a competitive leaderboard.
- Each login creates an eight-hour session. Revocation prevents subsequent authorized requests. The local world already loaded into a browser is not remotely erasable. The normal client rechecks its session every 90 seconds.
- Per-IP login and per-player action limits use shared database counters. A campus network may share a single IP. Monitor rejected logins and set provider firewall and spend alerts. The standalone reverse-proxy variant sees its immediate peer address. The Vercel adapter uses the platform's forwarded IP.
- No secrets are stored in the game bundle. Hashing filenames helps cache and release checks. Identifier renaming makes inspection less convenient. Neither makes rendered assets confidential to signed-in players. The original map attribution is retained.
- Keep valid private credentials in provider settings. The source checker detects selected patterns only. Review changes manually and use provider secret scanning where available.

## References

- [OWASP client-side security](https://cheatsheetseries.owasp.org/cheatsheets/AJAX_Security_Cheat_Sheet.html)
- [OWASP session management](https://cheatsheetseries.owasp.org/cheatsheets/Session_Management_Cheat_Sheet.html)
- [Vercel project configuration](https://vercel.com/docs/project-configuration/vercel-json)
- [Vercel deployment protection](https://vercel.com/docs/deployment-protection)
- [Vercel Node.js Functions](https://vercel.com/docs/functions/runtimes/node-js)

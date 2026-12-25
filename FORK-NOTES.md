# 3x-ui-pro: fork notes (English)

Technical handover for anyone (human or AI assistant) continuing this fork.
Persian version: [FORK-NOTES.fa.md](FORK-NOTES.fa.md).

- Fork: https://github.com/ArminKz79/3x-ui-pro (public, GPL-3.0)
- Upstream: https://github.com/MHSanaei/3x-ui. Current base: **v3.13.0** (merged by hand). Fork version: **v1.1.1**.
- Stack: Go backend in `internal/`, React/TypeScript frontend in `frontend/`, translations in `internal/web/translation/*.json` (14 locales).

## 1. What the fork changes

### 1.1 Fragmentation and Noises (Sub Formats)
Upstream replaced the *Fragmentation* and *Noises* tabs with *Final Mask*. The fork restores the v3.2.7 behaviour.
- Frontend: `frontend/src/pages/settings/SubscriptionFormatsTab.tsx`, `models/setting.ts`, `schemas/setting.ts`, generated types/zod/openapi.
- Backend: `internal/sub/{controller,json_service,sub}.go`, `internal/web/entity/entity.go`, `internal/web/service/setting.go`.
- Result: `subJsonFragment` / `subJsonNoises` settings and a `direct_out` freedom outbound (`fragment`, `noises`, `sockopt.dialerProxy`) in generated JSON subscriptions.

### 1.2 Sponsor removal
Removed sponsor banners on the login page and dashboard, the `/sponsors` page, its sidebar/router/command-palette entries, and the `menu.sponsors` key in all 14 locales. Files: `LoginPage.tsx`, `IndexPage.tsx`, `CommandPalette.tsx`, `panelRoutes.tsx`. Unused sponsor components still exist in the tree on purpose (smaller diff).

### 1.3 Per-inbound usage multiplier
Port of https://github.com/foxiranm5-star/Heimdall-Panel (full port, adapted). Each inbound has `UsageMultiplier` (column `usage_multiplier`, default 1.00, range 1 to 50, step 0.25 in the UI, normalized by `normalizeInboundUsageMultiplier`).

Design:
- Xray counts each client under a per-inbound runtime stat email `hmstat_<inboundId>_<16 base32 hash>`. The mapping lives in table `client_inbound_traffics` (model `ClientInboundTraffic`, unique `stat_email`).
- `addAccurateClientInboundTraffic` (in `internal/web/service/client_inbound_billing.go`, hooked at the start of `addClientTraffic`) converts per-stat-email deltas into billable bytes (x multiplier) and updates `client_traffics` (quota/rollup) with `database.ClampedAddExpr`.
- Real bytes keep driving online status, speed and traffic informs.
- `model.EnableRuntimeStatEmails()` (called in `web.NewServer`) turns rewriting on. `RuntimeClientEmailForInbound` skips WireGuard, MTProto, AmneziaWG and TUIC.
- `xray.RuntimeEmailResolver` (set in service init) maps logical to runtime email inside XrayAPI `AddUser`/`removeUser`.
- Missing mapping rows self-heal (`loadRuntimeClientTrafficMappings` -> `syncClientInboundTrafficMappingsForInbound`). Orphan rows are pruned at config generation.
- `GetOnlineUsers` returns `canonicalOnlineUsers(...)`, so IP-limit and online lists see logical emails. `CanonicalClientTrafficDeltas` is applied in `internal/web/job/xray_traffic_job.go`.
- Node inbounds adopt the multiplier from the node snapshot (`inbound_node.go`, `runtime/remote.go`).
- Touched: `internal/database/model/*`, `internal/database/{db,migrate_data}.go`, `internal/web/service/{client_inbound_billing,inbound_traffic,client_traffic,xray,inbound,inbound_node}.go`, `internal/web/runtime/remote.go`, `internal/xray/api.go`, `internal/web/web.go`, frontend inbound form/columns/schemas, generated files, openapi, translations (`pages.inbounds.usageMultiplier(+Help)`).

### 1.4 Distribution
- `install.sh`, `update.sh`, `x-ui.sh` and the panel self-updater (`internal/web/service/panel/panel.go`) use `ArminKz79/3x-ui-pro` releases. `install.sh` has `min_version="1.0.0"`.
- `.github/workflows/release.yml` builds only on pushed `v*.*.*` tags. `dev-latest` is gone.
- `README.md` is Persian (default), `README.en.md` English. No Docker image is published.

### 1.5 Changing inbound IDs
`POST /panel/api/inbounds/:id/changeId` (`inbound_change_id.go`, row menu "Change ID"). Only for a disabled, local (non-node) inbound. Deleting an inbound now resets the ID sequence to `MAX(id)`, so the last freed ID is reused. Do not use on a panel that is itself a node of a master.

## 2. Rules and gotchas
- The panel version comes from `internal/config/version` (file, trailing LF), **not** from the git tag. Bump the file *before* tagging. Write it with `printf '1.1.1\n' > internal/config/version`.
- Release flow: bump version, commit, push `main`, `git tag vX.Y.Z`, `git push origin vX.Y.Z`, wait for the Release workflow. Pushing workflow files needs a PAT with `repo` + `workflow` scopes. Delete the PAT afterwards. Never paste tokens in chat.
- Commits must carry only the owner's name (`ArminKz79 <arminaabb@gmail.com>`), no Co-Authored-By or Claude trailers.
- Known ignorable CI failures: Docker (missing Docker Hub secrets), govulncheck (Go stdlib advisories), Docs Deploy (disabled).
- Do not test new builds on the production server first. Use a test server.
- v1.0.1 was built from a commit whose version file said 1.0.0 (panel shows v1.0.0). Safe to delete that release/tag.

## 3. Updating from upstream
```bash
git remote add upstream https://github.com/MHSanaei/3x-ui.git   # once
git fetch upstream --tags
git merge vX.Y.Z
```
- No conflicts: bump version, push, tag.
- Conflicts (v3.13.0 had 7): `install.sh`, `update.sh` (keep fork URLs and `min_version`), `version`, `model.go` (keep `UsageMultiplier` after `Total` in `Inbound`), `xray.go` (keep `pruneOrphanClientInboundTraffics` and `canonicalOnlineUsers`), `internal/xray/api.go` (keep `RuntimeEmailResolver` hook in `AddUser` and `removeUser`), `xray_traffic_job.go` (keep the `CanonicalClientTrafficDeltas` hook).
- After merging verify: `cd frontend && npm ci && npx tsc --noEmit && npx oxlint src && npx vitest run --project unit`; check openapi still has `Inbound.usageMultiplier`; check README/URLs; let CI build.
- v3.13.0 merge was type-checked and frontend-tested, and CI built it. Go unit tests were not run by the assistant (the sandbox cannot build Go).

## 4. Findings and decisions
- Online to offline lag of about 30 s is expected (Xray ~20 s + panel grace 20 s). A faster-offline patch was written and **dropped** by the owner. Do not apply.
- IP limit (`check_client_ip_job.go`) uses the Xray online-users API; it is IP-based, so devices behind one NAT count as one IP and mobile IP churn causes false positives. Needs fail2ban for enforcement.
- HWID limit (upstream feature) is enforced only at subscription fetch via the `X-HWID` header (Happ and similar apps). v2rayNG does not send it. A copied config bypasses it.
- Exact concurrent-device limiting is not possible with Xray. No work was done on this.
- ShahanPanel was evaluated as a source for user limits: not applicable (SSH-centred, different design).

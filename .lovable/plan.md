## Cél

Automatikus biztonsági szkennelés minden push és PR előtt GitHub Actions segítségével. A workflow blokkolja a merge-t, ha kritikus sérülékenységet talál.

## Előfeltétel

A projekt GitHub-hoz legyen szinkronizálva (Plus menü → GitHub → Connect project). A workflow fájl a Lovable → GitHub sync-en keresztül kerül a repóba, onnan aktiválódik.

## Létrehozandó fájl

**`.github/workflows/security.yml`** – négy párhuzamosan futó job:

### 1. Dependency Audit (`bun audit`)
- Ellenőrzi a `bun.lockb` / `package.json` függőségeit ismert CVE-k ellen
- `--audit-level=high` – csak high és critical találatokra fail-el
- Fut: minden push és PR

### 2. CodeQL (statikus kódelemzés)
- GitHub natív SAST engine, ingyenes publikus repóknak
- JavaScript/TypeScript nyelv, `security-extended` query set
- Eredmény a repó **Security → Code scanning** fülén
- Fut: push main-re, PR, heti ütemezés (hétfő reggel)

### 3. Gitleaks (secret scan)
- Detektálja a véletlenül commitolt API kulcsokat, tokeneket
- Teljes git history-t szkenneli PR-en
- Fut: minden push és PR

### 4. Trivy (filesystem + config scan)
- Dependency + IaC + misconfiguration ellenőrzés
- SARIF report feltöltés a GitHub Security fülre
- `severity: CRITICAL,HIGH` – csak ezekre fail-el

## Trigger konfiguráció

```yaml
on:
  push:
    branches: [main]
  pull_request:
    branches: [main]
  schedule:
    - cron: '0 6 * * 1'  # heti ellenőrzés hétfő 06:00 UTC
```

## Branch protection (kézi lépés a GitHub-on)

A workflow létrehozása után a felhasználónak be kell állítania:
- Repo Settings → Branches → main → **Require status checks to pass before merging**
- Kiválasztani: `dependency-audit`, `codeql`, `gitleaks`, `trivy`

Enélkül a workflow csak jelez, de nem blokkol.

## Amit NEM tartalmaz

- Nincs szerver-oldali kód változtatás, sem adatbázis migráció
- Nem érinti a Lovable Cloud beépített biztonsági szkennerét (az továbbra is fut a Security fülön)
- Nem cserél le semmilyen meglévő workflow-t (jelenleg nincs `.github/workflows/` mappa)

## Technikai részletek

- Runner: `ubuntu-latest`
- Bun setup: `oven-sh/setup-bun@v2`
- CodeQL: `github/codeql-action/init@v3` + `analyze@v3`
- Gitleaks: `gitleaks/gitleaks-action@v2`
- Trivy: `aquasecurity/trivy-action@master` SARIF outputtal + `github/codeql-action/upload-sarif@v3`
- Nem kell titkot beállítani – a `GITHUB_TOKEN` automatikusan elérhető

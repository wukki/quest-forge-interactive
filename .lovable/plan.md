
## Cél
A `bun audit --audit-level=high` jelenleg 16 magas súlyosságú sebezhetőséget talál, és megbuktatja a Security Scan workflow-t. Cél: tiszta audit + zöld CI, breaking change nélkül ott, ahol lehet.

## Elemzés

A findingek két csoportra oszlanak:

**A) Tranzitív függőségek — csak `bun update` kell (nincs breaking):**
- `cross-spawn` (eslint, tailwind/sucrase alatt)
- `glob`, `minimatch`, `picomatch` (tailwind/sucrase, eslint, typescript-eslint alatt)
- `lodash` (recharts alatt — recharts újabb verzió már nem használja sebezhető útvonalon)
- `rollup` (vite alatt)
- `flatted` (eslint alatt)
- `@remix-run/router` (react-router-dom alatt)

Ezeket a `bun update` a `package.json` semver rangeken belül feloldja.

**B) Direkt függőség — `vite`:**
- Jelenleg `vite <=6.4.2` sebezhető (Windows path bypass). A javítás `vite@6.4.3+`.
- A projekt Vite 5-ön van (package.json range `^5.x`). A `^` miatt önmagában a `bun update` nem lép 6-ra. Két opció:
  - **B1 (ajánlott):** minor bump a package.json-ban `vite` → `^6.4.3`, plusz `@vitejs/plugin-react-swc` a kompatibilis verzióra. A Vite 5→6 a mi setupunkban (React SPA, standard plugin, nincs custom SSR) gyakorlatilag drop-in; a preview és build ugyanúgy megy.
  - **B2:** marad Vite 5, és a `vite` findinget `ignore`-oljuk `manage_security_finding`-gel azzal a magyarázattal, hogy a bypass csak Windows dev szerveren releváns, prodban statikus buildet szolgálunk ki. (Az audit továbbra is failelne, ezért ez csak akkor működik, ha a CI-t is módosítjuk — lásd lentebb.)

## Terv

1. **Frissítés futtatása**
   - `bun update` a tranzitív findingek feloldására.
   - `package.json`: `vite` → `^6.4.3`, `@vitejs/plugin-react-swc` a Vite 6-kompatibilis legújabb minor verzióra.
   - Új `bun.lock` commitolódik.

2. **Verifikáció**
   - `bun audit --audit-level=high` — cél: 0 finding, exit 0.
   - Build/preview smoke: dev szerver indul, fő oldalak (Kalandok, GamePlay, Admin) rendernek.

3. **Fallback, ha marad finding**
   - Ha valamelyik tranzitív library nem tud a semver rangen belül tiszta verzióra ugrani (jellemzően `tailwindcss/sucrase` láncok), akkor `overrides` mezőt teszünk a `package.json`-ba a konkrét biztonságos verzióra kényszerítve.
   - Csak akkor `ignore`-olunk finding-et a scanner memóriában, ha upstream még nincs fix — most nem várható ilyen.

4. **CI változtatás: nincs.** A `.github/workflows/security.yml` marad, csak most zöldre fordul.

## Technikai részletek

- Vite 6 breaking change ellenőrzés a repóban: nincs custom `vite.config.ts` middleware vagy SSR API használat, csak `defineConfig`, `react-swc` plugin, `path` alias — mind kompatibilis.
- `@vitejs/plugin-react-swc` 3.7+ támogatja a Vite 6-ot.
- `bun update` a `lockfileVersion`-t nem változtatja, csak a resolved verziókat.
- Ha az `overrides` kell, példa:
  ```json
  "overrides": {
    "cross-spawn": "^7.0.5",
    "minimatch": "^9.0.5",
    "picomatch": "^2.3.2"
  }
  ```

## Nem érintett
- Nincs alkalmazáskód-módosítás.
- Nincs adatbázis-migráció.
- Nincs UI változás.

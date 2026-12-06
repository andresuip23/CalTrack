# HANDOFF — CalorieTracker

Actualizado: 2026-12-06 · Rama de trabajo: `dev`

## Manera de trabajar

- **Orquestador** (sesión principal, Opus): decide, divide tareas, revisa resultados, hace commits. No implementa directo salvo cambios triviales.
- **`lector`** (Haiku, `.claude/agents/lector.md`): solo lectura. Explora, rastrea flujos, responde con `ruta:línea`.
- **`implementador`** (Sonnet, `.claude/agents/implementador.md`): implementa una tarea concreta por vez; corre `npm run lint` y `npm run build` al terminar; no hace commit.
- **Modos obligatorios** en los tres: **caveman** (respuestas tersas; MCP `caveman_compress/retrieve` para contenido largo) y **ponytail** (cambio mínimo completo, reutilizar antes de escribir, sin features no pedidas, cerrar con riesgos/no verificado).
- **Git**: trabajo en `dev`, un commit por tarea (mensaje en español), PR `dev → main` lo abre/mergea el usuario. `.claude/` se versiona.
- **Verificación**: gate = `npm run lint` + `npm run build` + `for f in src/lib/*.check.mjs; do node $f; done` (self-checks de lógica pura, sin framework). Vitest solo para lógica pura nueva o corregida (cálculos, validaciones); se agrega con el primer fix que lo amerite.
- **Idioma**: UI y comunicación en español.

## Qué hace el proyecto

App web (móvil primero) para registrar calorías y macros. Sesión anónima automática; vinculable a Google conservando datos (`linkWithPopup`).

- **Hoy**: resumen (consumo vs meta efectiva, macros, peso), ejercicio (`kcal = MET × peso × h`, o manual), selector de tiempo de comida, registro manual, buscador USDA, lista agrupada por tiempo ("Sin clasificar" para huérfanas).
- **Mis comidas**: presets CRUD + registrar en tiempo activo.
- **Semana**: gráficas SVG 7/14/30 días (kcal vs meta base, quemadas, proteína, peso) + historial.
- **Ajustes**: cuenta, metas/peso (validados), % crédito ejercicio (default on, 50%), editor de tiempos de comida.

Meta efectiva del día = `goals.calories + round(quemadas × percent/100)` (`src/context/AppContext.jsx:74-77`).

## Organización

```
src/
  main.jsx, App.jsx           montaje y pestañas
  firebase.js                 init Firebase (config por import.meta.env VITE_FIREBASE_*)
  context/AppContext.jsx      DataProvider (6 hooks → value de useApp), AppProvider (gate auth), useApp
  hooks/                      useAuth, useMeals, useWorkouts, usePresets, useUserSettings, useDailySummaries
  components/
    daily/   presets/   weekly/   settings/   modal/   layout/   ui/ (Button, Card, Input, ProgressBar)
```

- Estado: solo React Context; componentes consumen `useApp()`. `DataProvider key={uid}` reinicia todo al cambiar usuario.
- **Firestore** bajo `users/{uid}/`: `settings/profile` (goals, weight, mealSlots, exerciseCredit), `meals`, `workouts` (consulta por `date` "YYYY-MM-DD" local), `presets`, `daily_summaries/{YYYY-MM-DD}` (escrito por efecto en AppContext mientras la app está abierta).
- **USDA FoodData Central** en `components/modal/FoodSearchModal.jsx` (clave `VITE_USDA_API_KEY`, fallback `DEMO_KEY`).
- Secretos en `.env.local` (ignorado por git).

## Estado actual (baseline 2026-12-06)

- `npm run build`: OK (aviso chunk 818 kB).
- `npm run lint`: **27 problemas** tras tareas 1-3 (baseline 28) (27 errores, 1 warning). Mayoría `'React' is defined but never used`; además `setState` en efecto (`MealSlotsEditor.jsx:19`), `react-refresh/only-export-components` (`AppContext.jsx:203`, `WorkoutCard.jsx:8`), deps faltantes (`AppContext.jsx:94`).
- Sin tests, sin CI, README es plantilla de Vite.
- **Reglas de Firestore**: `firestore.rules` (solo dueño `users/{uid}`, validación de campos/rangos, resto denegado). Deploy aparte de Vercel: consola Firebase o `firebase deploy --only firestore:rules --project <id>`. Al cambiar campos o límites en código, actualizar reglas en el mismo commit.
- **Hosting**: Vercel (solo frontend).

## Decisiones de producto (2026-12-06)

- **Objetivo rector**: registrar en el menor tiempo posible (menos toques, menos pantallas).
- **Visual**: dirección **B "Instrumento"** — oscuro sobrio, monocromo + 1 acento, sin degradados, sin tarjetas anidadas, tipografía numérica protagonista (cifras tabulares), denso.
- **Plataforma**: mobile-first (uso principal), pero usable en escritorio (nav inferior en móvil, lateral/2 columnas en escritorio).
- **Días anteriores**: ver/añadir/editar/borrar en los **últimos 7 días** (hoy − 6 … hoy). En días pasados el resumen diario no pisa el `weight` guardado.

## Roadmap

Tareas 1–6 y B hechas (ver registro). Pendiente:

**Fase 1 — funcional** (hecha; reglas publicadas 2026-12-06)
- 1a. Selector de día (últimos 7) en Hoy: meals/workouts/resumen por día seleccionado; `todayStr` se recalcula (corrige bug de medianoche).
- 1b. Editar comida (nombre/kcal/macros/tiempo). Reglas: `update` en meals con `validMeal()` y `date` inmutable.
- 1c. Recientes: últimas comidas distintas, repetir con 1 toque en el día/tiempo activo.
- 1d. Tiempo de comida automático por hora (según historial; fallback primer tiempo).

**Fase 2 — rediseño B + "Añadir" único**
- ~~Sistema visual + layout responsive~~ (2a). Tokens en `src/index.css` (`bg surface line fg mute accent danger`, utilities `num`, `field-label`); primitivas `ui/` (Button, Card=sección plana, Input/Select, ProgressBar, Chip, Alert). Usar tokens, nunca hex sueltos.
- ~~Añadir único~~ (2b): `modal/AddSheet.jsx` (+ `modal/ManualEntry.jsx`), abre con `openAdd(slotId)`. Lógica en `src/lib/addSearch.js`, límites en `src/lib/limits.js` (fuente única; deben coincidir con `firestore.rules`).
- **Pendiente**: verificación visual en móvil 360px y escritorio.

**Fase 3 — rapidez extra** (hecha; sin verificación en dispositivo real: instalación PWA, offline, cámara)
- Copiar tiempo de comida de ayer (1 toque).
- PWA instalable + caché offline de Firestore.
- Open Food Facts (búsqueda en español) + código de barras (`BarcodeDetector`: Chrome Android sí, Safari iOS no).

**Deuda (después de fases)**
- Lint: quedan 4 (`AppContext.jsx`: import React, deps del efecto resumen, react-refresh; `WorkoutCard.jsx` export `WORKOUT_TYPES`).
- Gráfica compara con meta base, no efectiva; helpers `r1/fmt` duplicados; README real.
- Menores 2b: reciente con sufijo ("Avena ×1.5") se re-escala; mismo nombre aparece en presets y recientes; "350.5" no cuenta como kcal rápidas.
- Offline: rechazos del servidor al reconectar solo van a `console.error`; wifi cautivo (`navigator.onLine` true) aún cuelga la UI.
- Búsqueda OFF (`search.pl`) no validada contra la API real (sí la de producto por código).
- Riesgo: si `handleAddMeal` rechaza tras escribir, reintentar puede duplicar.

Fuera de alcance (decidido): foto con IA, social, metas avanzadas.

## Registro de avance

| # | Tarea | Estado | Commit |
|---|-------|--------|--------|
| 1 | Ajustes pisan metas (+ efecto resumen no pisa peso) | hecho | 41d17f1 |
| 2 | Borrador tiempos de comida | hecho | e54e129 |
| 3 | `daily_summaries` sin date | hecho | 41d17f1 |
| 4 | Errores sin capturar | hecho | cd1f765 |
| 5 | USDA `res.ok` | hecho | cd1f765 |
| 6 | Reglas Firestore versionadas | hecho | 9da6e59 |
| B | Validación cliente = reglas (límites en `MealForm.jsx` exportados) | hecho | 8eb9f19 |
| 1a-1b | Navegar 7 días + editar comida (reglas: update meals) | hecho | 65637ea |
| 1c-1d | Recientes + tiempo de comida automático | hecho | 0201643 |
| 2a | Rediseño B + layout responsive (sin verificación visual aún) | hecho | fc6ec22 |
| 2b | Añadir único (AddSheet: presets/recientes/USDA/kcal rápidas/porciones/manual) | hecho | d870fea |
| 3a | Repetir tiempo de comida del día anterior (writeBatch) | hecho | d06ff22 |
| 3c | Open Food Facts + código de barras (texto y cámara) | hecho | 54125f3 |
| 3b | PWA instalable (vite-plugin-pwa) + caché local Firestore | hecho | 9d9add5 |
| 3b' | Escrituras offline no cuelgan la UI (`src/lib/write.js` settle) | hecho | dd15757 |

Notas tareas 1-5: no probadas en navegador. Riesgo abierto: si `handleAddMeal` rechaza tras escribir en Firestore, reintentar puede duplicar la comida.

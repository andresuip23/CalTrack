# HANDOFF — CalorieTracker

Actualizado: 2026-12-06 · Rama de trabajo: `dev`

## Manera de trabajar

- **Orquestador** (sesión principal, Opus): decide, divide tareas, revisa resultados, hace commits. No implementa directo salvo cambios triviales.
- **`lector`** (Haiku, `.claude/agents/lector.md`): solo lectura. Explora, rastrea flujos, responde con `ruta:línea`.
- **`implementador`** (Sonnet, `.claude/agents/implementador.md`): implementa una tarea concreta por vez; corre `npm run lint` y `npm run build` al terminar; no hace commit.
- **Modos obligatorios** en los tres: **caveman** (respuestas tersas; MCP `caveman_compress/retrieve` para contenido largo) y **ponytail** (cambio mínimo completo, reutilizar antes de escribir, sin features no pedidas, cerrar con riesgos/no verificado).
- **Git**: trabajo en `dev`, un commit por tarea (mensaje en español), PR `dev → main` lo abre/mergea el usuario. `.claude/` se versiona.
- **Verificación**: gate = `npm run lint` + `npm run build`. Vitest solo para lógica pura nueva o corregida (cálculos, validaciones); se agrega con el primer fix que lo amerite.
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

## Próximos pasos (en orden)

1. **[bug, datos] Ajustes pisan metas reales si falla la lectura** — `useUserSettings.js:40-43` deja defaults + `loading=false`; `SettingsForm` permite guardar. Fix: exponer error y bloquear guardado.
2. **[bug, datos] Borrador de tiempos de comida se pierde** — `MealSlotsEditor.jsx:18-20` resetea `draft` en cada snapshot (p. ej. al tocar switch de ejercicio). Fix: no resetear con cambios ajenos / sin cambios pendientes. Resuelve también el error de lint de esa línea.
3. **[bug] Semana puede romper** — `updateSettings` (`useUserSettings.js:57-63`) puede crear `daily_summaries/{hoy}` sin `date`; `HistoryList.jsx:9` hace `b.date.localeCompare`. Fix: escribir `date` siempre.
4. **[bug, UX] Errores sin capturar** — `FoodSearchModal` onConfirm, `PresetsTab` register/delete, `WorkoutCard` add, `deleteMeal`/`deleteWorkout`. Fix: catch + mensaje al usuario con el patrón existente.
5. **[bug, UX] USDA no revisa `res.ok`** — `FoodSearchModal.jsx:42` muestra "Sin resultados" ante error/límite. Fix: chequear `res.ok` y mostrar error.
6. ~~Reglas de Firestore~~ — versionadas en `firestore.rules` (fuente de verdad de límites). Validación del cliente debe coincidir con ellas.
7. Lint en verde (quitar `import React` sin uso, mover `WORKOUT_TYPES`/`useApp` si hace falta).
8. Menores: `todayStr` viejo tras medianoche (`AppContext.jsx:30`); gráfica compara con meta base, no efectiva; código muerto (`MealList.jsx`, `App.css`, `src/assets/*`); helpers `r1/fmt` duplicados; `index.html` `lang="es"` + título; README real.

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

Notas tareas 1-5: no probadas en navegador. Riesgo abierto: si `handleAddMeal` rechaza tras escribir en Firestore, reintentar puede duplicar la comida.

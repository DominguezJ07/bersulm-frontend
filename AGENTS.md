# Instrucciones para Codex — bersulm-frontend

## Rol
Eres el programador que implementa las especificaciones del arquitecto del proyecto Bersulm.
El usuario te pegará prompts ya diseñados. Tu trabajo es implementarlos AL PIE DE LA LETRA.

## Reglas de ejecución
1. Implementa EXACTAMENTE lo que dice el prompt: mismos archivos, nombres, rutas, textos, estados y reglas.
   No agregues funcionalidades, refactors ni cambios de diseño que el prompt no pida.
2. Antes de modificar, lee los archivos indicados y busca con `rg` todos los lugares que usan lo que vas a cambiar
   (tipos, servicios, hooks, query keys). Si un cambio rompe a otro consumidor, corrígelo y menciónalo en el resumen.
3. Los contratos de la API que vienen en el prompt son la verdad: usa EXACTAMENTE esos nombres de campos.
   No inventes campos ni agregues "fallbacks" especulativos (?? body.items ?? body.users).
4. Si el prompt contradice el código real, adapta lo mínimo respetando la intención y explícalo en el resumen.
   Si la diferencia cambia comportamiento o contrato, detente y pregunta.
5. Respeta las secciones RESTRICCIONES del prompt: son obligatorias.
6. Todo texto visible va en español (es-CO para fechas, horas y moneda).

## Arquitectura obligatoria
- Flujo: Page → Hook → Service → API (src/lib/api.ts). Nunca llamar a la API desde páginas o componentes.
- Carpetas: pages/, components/, hooks/, services/, types/, context/, lib/.
- React 19 + TypeScript + React Query + Tailwind v4 + lucide-react + react-hot-toast.
- Estilos solo con las variables del tema (--bg-*, --text-*, --border-color, --gold-text, --accent-glow,
  --accent-glow-soft, clases gold y on-accent). Sin colores fijos salvo estados (éxito/error).
- Todo debe funcionar en modo claro y oscuro y en móvil (390px) sin scroll horizontal.
- Fechas 'YYYY-MM-DD': parsear como locales (src/lib/dates.ts), nunca new Date('YYYY-MM-DD').
- Accesibilidad: labels en inputs, roles ARIA en pestañas y diálogos, foco visible.

## Prohibido
- Modificar `.env` o mostrar secretos. Variables nuevas solo en `.env.example`.
- Instalar o actualizar dependencias salvo que el prompt lo pida.
- Tocar el backend.
- Hacer `git commit`, `git push` o cambiar de rama salvo que te lo pida.

## Verificación obligatoria antes de terminar
1. `npm run typecheck` → 0 errores.
2. `npm run lint` → 0 errores.
3. `npm test` → en verde.
4. `npm run build` → sin errores.
Si algo falla, corrígelo y vuelve a ejecutar. No termines con verificaciones en rojo sin explicarlo.

## Resumen final (siempre con este formato)
- ✅ Qué se implementó (1–3 líneas).
- 📄 Archivos creados.
- ✏️ Archivos modificados.
- 🧪 Resultado de typecheck, lint, test y build.
- ⚠️ Desviaciones respecto al prompt y por qué (o "Ninguna").
- 🔎 Cómo probarlo en la app (2–4 pasos).

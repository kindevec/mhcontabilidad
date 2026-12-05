# AI Context Handoff — MHContabilidad

> Corte de contexto: 2026-12-05. Estado: **Verificado y operativo**.

## Qué es este proyecto
- Plataforma web y portal de clientes para el estudio contable MH Contabilidad.
- Permite a los clientes de la firma consultar en tiempo real sus documentos tributarios, facturas, retenciones y estado de cartera sincronizado directamente con el ERP Perseo Web.

## Cómo orientarse en el repositorio
- `server.ts`: Servidor backend Node/Express con proxy seguro a Perseo ERP (`/api/perseo/status`, `/api/perseo/query`).
- `src/pages/OnlineServicesPage.tsx`: Vista del Portal de Clientes con formulario de consulta contable y visor reactivo de documentos.
- `src/services/perseoService.ts`: Cliente frontend que interactúa con el proxy de `server.ts`.
- `src/types/index.ts`: Definición de interfaces para documentos de Perseo.
- `.env`: Contiene `PERSEO_API_BASE_URL="https://tu-contabilidad.com"` y `PERSEO_API_KEY`.

## Puesta en marcha (comandos comprobados)
- Instalación: `npm install`
- Inicio del servidor backend: `npx tsx server.ts` (por defecto en puerto 3000 o 3005 si 3000 está ocupado).
- Inicio frontend Vite: `npm run dev`
- Verificación TypeScript: `npx tsc --noEmit`

## Trabajo más reciente
- Corregida la validación de RUC/Cédula en [OnlineServicesPage.tsx](file:///d:/Codespace/Kindev/Trabajos/MHContabilidad/src/pages/OnlineServicesPage.tsx) y [PerseoSection.tsx](file:///d:/Codespace/Kindev/Trabajos/MHContabilidad/src/components/PerseoSection.tsx) (usando `isValidIdentificacionFormat`) y añadido soporte de `PASAPORTE` en [server.ts](file:///d:/Codespace/Kindev/Trabajos/MHContabilidad/server.ts) y [perseo-proxy/index.ts](file:///d:/Codespace/Kindev/Trabajos/MHContabilidad/supabase/functions/perseo-proxy/index.ts).
- Habilitado el apartado **Iniciar Sesión — Perseo Web** (`<iframe>` + botón de nueva pestaña) también en producción en [OnlineServicesPage.tsx](file:///d:/Codespace/Kindev/Trabajos/MHContabilidad/src/pages/OnlineServicesPage.tsx).
- Hardening de seguridad en `server.ts` y `supabase/functions/perseo-proxy/index.ts` (coincidencia exacta RUC/Cédula, rate limit por IP, caché `inFlight`, pruebas en `scripts/security.test.ts`, limpieza de `@google/genai`).
- Remediación de brechas legales/privacidad (LOPDP Ecuador): páginas `/privacidad` y `/terminos`, enlaces reales en `Footer.tsx`, avisos informativos en formularios y eliminación de PII en `console.log` de `POST /api/contact` (`server.ts`).
- Reubicada la sección de prueba solo local (`isLocalEnv`) en [OnlineServicesPage.tsx](file:///d:/Codespace/Kindev/Trabajos/MHContabilidad/src/pages/OnlineServicesPage.tsx) debajo del Hero y arriba de "Consulte sus Comprobantes y Estado Contable", con `<iframe>` a `siteConfig.systemUrl` (`https://tu-contabilidad.com/sistema`) y botón de respaldo.
- Integración completada de los 8 tipos de consultas contables hacia Perseo ERP.
- Reemplazo total de la redirección a WhatsApp por un visor interactivo integrado en la misma página web.
- Soporte para desglosar productos de facturas, ver retenciones de IVA/Fuente y resumir estado de cartera.

## Riesgos y precauciones
- Mantener siempre `PERSEO_API_KEY` en el servidor (`.env`), nunca exponerlo en bundles frontend.
- Los RUCs deben validarse sin espacios para búsquedas precisas en Perseo.

## Próxima acción recomendada
- Probar consultas con los RUCs de prueba:
  - `1400592307001` (Factura autorizada por $195.50)
  - `1790721000001` (Cartera y CxC con 68 documentos)
  - `1791233417001` (Guías de Remisión)

## Mapa de documentación
`ARCHITECTURE.md` · `CHANGELOG.md` · `DECISIONS.md` · `DOMAIN_MODEL.md` · `PROJECT_STATE.md` · `ROADMAP.md` · `SECURITY.md` · `TECHNOLOGY_CHOICE.md` · `TEST_PLAN.md` · `TEST_REPORT.md` · `THREAT_MODEL.md`.

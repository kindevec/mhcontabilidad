# Estado del proyecto — MHContabilidad

> Corte: 2026-12-05 · Nivel de confianza: alto (compilación TypeScript, tests de seguridad y build Vite verificados tras el último cambio).

## Resumen ejecutivo
- Objetivo de la iteración: Implementación del **Portal de Proveedores** con consultas en tiempo real de cuentas por pagar (CxP), historial de pagos y comprobantes de retención con Perseo ERP.
- Estado general: Operativo. El backend Express (`server.ts`) y la interfaz React (`OnlineServicesPage.tsx`) permiten alternar fluidamente entre el Portal de Clientes y el Portal de Proveedores en `/portal-proveedores` o `/portal-clientes`.
- Base URL Perseo: `https://tu-contabilidad.com` (asociado a `STP INDUSTRIAL GROUPJH S.A.S.`, RUC: 1793210890001).

## Estado por área
| Área | Estado comprobado | Evidencia | Bloqueo |
| --- | --- | --- | --- |
| Backend Proxy API | Operativo con Caché | `server.ts` con TTL 10m para clientes, proveedores, cxp y pagos | Ninguno |
| Frontend Portal Proveedores | Operativo | `OnlineServicesPage.tsx` con tabs Clientes/Proveedores y visor interactivo | Ninguno |
| Frontend Portal Clientes | Operativo | 8 tipos de consultas contables directas | Ninguno |
| Enrutamiento y Navegación | Operativo | `/portal-proveedores`, `/proveedores` y navbar en `siteConfig.ts` | Ninguno |
| Tipado TypeScript y Build | Verificado | `npx tsc --noEmit` y `npm run build` sin errores | Ninguno |

## Trabajo realizado recientemente
- **Fix búsqueda por RUC/Cédula/Pasaporte en Portal de Clientes**: Reemplazada la validación estricta de módulo 10/11 en frontend ([OnlineServicesPage.tsx](file:///d:/Codespace/Kindev/Trabajos/MHContabilidad/src/pages/OnlineServicesPage.tsx) y [PerseoSection.tsx](file:///d:/Codespace/Kindev/Trabajos/MHContabilidad/src/components/PerseoSection.tsx)) por `isValidIdentificacionFormat`, y habilitado `PASAPORTE` en [server.ts](file:///d:/Codespace/Kindev/Trabajos/MHContabilidad/server.ts) y [perseo-proxy/index.ts](file:///d:/Codespace/Kindev/Trabajos/MHContabilidad/supabase/functions/perseo-proxy/index.ts).
- **Login Perseo Web habilitado en producción**: Removida la guarda `isLocalEnv` en [OnlineServicesPage.tsx](file:///d:/Codespace/Kindev/Trabajos/MHContabilidad/src/pages/OnlineServicesPage.tsx) y añadido `frame-src` en [vercel.json](file:///d:/Codespace/Kindev/Trabajos/MHContabilidad/vercel.json).
- **Hardening de seguridad y limpieza de código**: Coincidencia exacta de cédula/RUC en [server.ts](file:///d:/Codespace/Kindev/Trabajos/MHContabilidad/server.ts) y [perseo-proxy/index.ts](file:///d:/Codespace/Kindev/Trabajos/MHContabilidad/supabase/functions/perseo-proxy/index.ts), rate limiting por IP (`429`), deduplicación `inFlight` de caché, eliminación de `contactSubmissions` en RAM y `@google/genai`, CSP en [vercel.json](file:///d:/Codespace/Kindev/Trabajos/MHContabilidad/vercel.json), y pruebas en [security.test.ts](file:///d:/Codespace/Kindev/Trabajos/MHContabilidad/scripts/security.test.ts).
- **Auditoría y remediación legal/privacidad (LOPDP)**: Creadas páginas `/privacidad` ([PrivacyPage.tsx](file:///d:/Codespace/Kindev/Trabajos/MHContabilidad/src/pages/PrivacyPage.tsx)) y `/terminos` ([TermsPage.tsx](file:///d:/Codespace/Kindev/Trabajos/MHContabilidad/src/pages/TermsPage.tsx)), corregidos enlaces del [Footer.tsx](file:///d:/Codespace/Kindev/Trabajos/MHContabilidad/src/components/Footer.tsx), añadidos avisos LOPDP en formularios y omitido PII en `console.log` de `POST /api/contact` ([server.ts](file:///d:/Codespace/Kindev/Trabajos/MHContabilidad/server.ts#L840)).
- Reubicada la sección de prueba **solo en entorno local** (`import.meta.env.DEV` o `localhost`/`127.0.0.1`) en [OnlineServicesPage.tsx](file:///d:/Codespace/Kindev/Trabajos/MHContabilidad/src/pages/OnlineServicesPage.tsx) justo debajo del Hero y encima del módulo "Consulte sus Comprobantes y Estado Contable", con `<iframe>` embebido hacia `https://tu-contabilidad.com/sistema` y botón de respaldo.
- Implementado el **Portal de Proveedores** con 4 tipos de consultas contables:
  1. Estado de Cuenta y Cuentas por Pagar (CxP): saldo pendiente, total facturado y pagado.
  2. Historial de Pagos Recibidos: comprobantes de egreso con detalle de facturas pagadas.
  3. Comprobantes de Retención emitidos al proveedor con botón de copia SRI.
  4. Facturas de Compra registradas.
- Caché en memoria en `server.ts` para agilizar respuestas de 340 proveedores y miles de transacciones.
- Pestañas conmutables en la interfaz web de consultas y enlaces en la barra de navegación superior.

## Calidad y validación
- Tests: Verificación en vivo realizada contra endpoints reales mediante Node test script. (Ver `TEST_REPORT.md`).
- Build: Código validado con TypeScript compiler.
- Riesgos: No exponer el API Key al frontend; se maneja vía variables de entorno.

## Próximos pasos priorizados
1. Desplegar backend en entorno de producción o staging para el cliente.
2. Añadir paginación en frontend si los clientes superan más de 50 registros por consulta.
3. Permitir descargar reportes generados en PDF/Excel directamente desde el visor web.

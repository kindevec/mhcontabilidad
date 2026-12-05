# Informe de pruebas — MHContabilidad

> Última ejecución registrada: 2026-12-05.

## Resumen más reciente
- Fecha de ejecución: 2026-11-21.
- Entorno: Windows Node.js v20.19.0 / Express + Perseo Web Cloud.
- Resultado global: **PASÓ (VERIFICADO)**.
- Motivo: Verificación de compilación estática TypeScript, empaquetado Vite y pruebas de integración live para el Portal de Proveedores (catálogo de 340 proveedores, cuentas por pagar y comprobantes de pago).

## Registro de ejecuciones (añadir cada ejecución real)
| Fecha | Comando exacto | Entorno / referencia Git | Resultado | Evidencia | Observaciones |
| --- | --- | --- | --- | --- | --- |
| 2026-12-05 | `npm run lint`, `node --test scripts/security.test.ts` & `npm run build` | Local Windows Node.js + Vite 8.3.5 | PASÓ | 0 errores TS; 2/2 tests de seguridad pasaron (104.29ms); bundle generado en `dist/` en 786ms | Validado tras corregir validación de RUC/Cédula/Pasaporte; no se probó envío interactivo en navegador |
| 2026-12-04 | `npm run lint` (`tsc --noEmit`) & `npm run build` | Local Windows Node.js + Vite 8.3.5 | PASÓ | Cero errores TS; bundle generado en `dist/` en 849ms | Login Perseo Web habilitado en producción |
| 2026-12-03 | `node --test scripts/security.test.ts` & `npm run lint` & `npm run build` | Local Windows Node.js v26.13.0 + Vite 8.3.5 | PASÓ | 2/2 tests de seguridad pasaron (211.7ms); 0 errores TS; bundle generado en `dist/` en 1.65s | Tests cubren `isValidIdentificacionFormat` y `matchesReferenceDocument`; falta probar runtime Deno de Edge Function en vivo |
| 2026-12-03 | `npm run lint` (`tsc --noEmit`) & `npm run build` | Local Windows Node.js + Vite 8.3.5 | PASÓ | Cero errores TS; bundle generado en `dist/` en 893ms (incluye `PrivacyPage` y `TermsPage`) | Pendiente revisión visual en navegador y confirmación de razón social/RUC exacto por el titular |
| 2026-12-01 | `npx tsc --noEmit` | Local Windows Node.js | PASÓ | Salida limpia con código 0 tras reubicar sección embebida debajo del Hero en `OnlineServicesPage.tsx` | Prueba visual/login en iframe pendiente en navegador |
| 2026-12-01 | `npx tsc --noEmit` | Local Windows Node.js | PASÓ | Salida limpia con código 0 tras editar `OnlineServicesPage.tsx` | Prueba visual/login en iframe pendiente en navegador |
| 2026-11-22 | `npm run lint` & `npm run build` | Local Node.js + Vite 8 | PASÓ | Cero errores TS; bundle generado en 986ms | Validación cruzada LOPDP |
| 2026-11-22 | Pruebas live `/api/perseo/query` (4 casos) | Backend Express (puerto 3015) | PASÓ | Sin ref -> 403 `CROSS_VALIDATION_REQUIRED`; ref errónea -> 403 `VERIFICATION_FAILED`; cliente `1400592307001` (`estado_cuenta`, ref `259`) -> 200; proveedor `1790554295001` (`proveedor_cxp`, ref `1209`) -> 200 | Bloqueo efectivo en backend |
| 2026-11-21 | `npx tsc --noEmit` | Local Node.js | PASÓ | Cero errores en `server.ts`, `OnlineServicesPage.tsx`, `types/index.ts` | Tipos coherentes para Proveedores |
| 2026-11-21 | `npm run build` | Local Vite 8 | PASÓ | Build generado en `dist/` en 664ms | Empaquetado de producción validado |
| 2026-11-21 | Consulta `/api/proveedores_obtener` | Node.js live | PASÓ | 340 proveedores obtenidos en 0.53s | Precarga y mapeo por RUC verificado |
| 2026-11-21 | Consulta `/api/consulta_estadocuenta_proveedor` | Node.js live | PASÓ | RUC 1790554295001 devolvió 1 CxP ($137.97) en 0.9s | Cuentas por pagar operativas |
| 2026-11-21 | Consulta `/api/consulta_pagos` | Node.js live | PASÓ | Proveedor 1 devolvió 6 pagos ($530.50) con facturas pagadas | Pagos y comprobantes de egreso |
| 2026-11-20 | `npx tsc --noEmit` | Local Node.js | PASÓ | Cero errores en `server.ts`, `OnlineServicesPage.tsx`, `perseoService.ts` | Tipos TypeScript coherentes |
| 2026-11-20 | `npm run build` | Local Vite 8 | PASÓ | Build generado en `dist/` en 973ms sin advertencias | Empaquetado de producción validado |
| 2026-11-20 | Consulta live `/api/perseo/status` | Backend Express | PASÓ | `{ isConfigured: true, enterprise: 'STP INDUSTRIAL GROUPJH S.A.S.' }` | Conexión con Perseo confirmada |
| 2026-11-20 | Consulta live `/api/perseo/query` | Backend Express | PASÓ | RUC 1400592307001 devolvió 1 factura autorizada ($195.50) con detalles | Mapeo y filtrado en tiempo real |

## Limitaciones y verificaciones pendientes
- Verificar rendimiento con clientes que superen 500 documentos en cartera.

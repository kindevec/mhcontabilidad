# Registro de cambios — MHContabilidad

> Siguiendo la idea de un changelog legible. No inferir cambios sin revisar Git/código. Creado: 2026-11-20.

## [Unreleased] - 2026-12-05

### Corregido
- **Búsqueda de facturas por RUC/Cédula/Pasaporte en Portal de Clientes**: Reemplazada la validación estricta de dígito verificador (`validateEcuadorianDocument`) por `isValidIdentificacionFormat` (10 o 13 dígitos) en [OnlineServicesPage.tsx](file:///d:/Codespace/Kindev/Trabajos/MHContabilidad/src/pages/OnlineServicesPage.tsx) y [PerseoSection.tsx](file:///d:/Codespace/Kindev/Trabajos/MHContabilidad/src/components/PerseoSection.tsx), evitando el bloqueo de RUCs válidos emitidos por el SRI en Perseo.
- **Soporte de Pasaporte en proxy Perseo**: Añadida validación alfanumérica (5-20 caracteres) cuando `tipoDocumento === 'PASAPORTE'` en [server.ts](file:///d:/Codespace/Kindev/Trabajos/MHContabilidad/server.ts) y [perseo-proxy/index.ts](file:///d:/Codespace/Kindev/Trabajos/MHContabilidad/supabase/functions/perseo-proxy/index.ts).

## [Unreleased] - 2026-12-04

### Corregido
- **Visibilidad de login Perseo Web en producción**: Eliminada la restricción `isLocalEnv` en [OnlineServicesPage.tsx](file:///d:/Codespace/Kindev/Trabajos/MHContabilidad/src/pages/OnlineServicesPage.tsx) para mostrar la sección **"Iniciar Sesión — Perseo Web"** también en producción (`mhcontabilidadec.web.app`), y añadido `frame-src 'self' https://tu-contabilidad.com` en [vercel.json](file:///d:/Codespace/Kindev/Trabajos/MHContabilidad/vercel.json).

## [Unreleased] - 2026-12-03

### Añadido
- **Páginas legales (LOPDP Ecuador)**: Creadas [PrivacyPage.tsx](file:///d:/Codespace/Kindev/Trabajos/MHContabilidad/src/pages/PrivacyPage.tsx) (`/privacidad`) y [TermsPage.tsx](file:///d:/Codespace/Kindev/Trabajos/MHContabilidad/src/pages/TermsPage.tsx) (`/terminos`), registradas en [App.tsx](file:///d:/Codespace/Kindev/Trabajos/MHContabilidad/src/App.tsx).
- **Avisos LOPDP en formularios**: Añadidos enlaces informativos hacia `/privacidad` y `/terminos` en [ContactSection.tsx](file:///d:/Codespace/Kindev/Trabajos/MHContabilidad/src/components/ContactSection.tsx), [ContactPage.tsx](file:///d:/Codespace/Kindev/Trabajos/MHContabilidad/src/pages/ContactPage.tsx) y [OnlineServicesPage.tsx](file:///d:/Codespace/Kindev/Trabajos/MHContabilidad/src/pages/OnlineServicesPage.tsx).

### Corregido / Seguridad
- **Hardening de proxy Perseo (Express + Supabase Edge Function)**:
  - Exigida coincidencia exacta de cédula/RUC (10 o 13 dígitos vía [securityValidation.ts](file:///d:/Codespace/Kindev/Trabajos/MHContabilidad/src/lib/securityValidation.ts)) eliminando filtros parciales con `.includes()` y búsquedas por `razonsocial` en [server.ts](file:///d:/Codespace/Kindev/Trabajos/MHContabilidad/server.ts) y [perseo-proxy/index.ts](file:///d:/Codespace/Kindev/Trabajos/MHContabilidad/supabase/functions/perseo-proxy/index.ts).
  - Añadido rate limiting en memoria por IP (`429`) en `/api/perseo/query`, `/api/contact` y `perseo-proxy`.
  - Añadida deduplicación `inFlight` en `perseoCache` ([server.ts](file:///d:/Codespace/Kindev/Trabajos/MHContabilidad/server.ts)) para evitar estampidas al expirar el TTL.
  - Eliminado el arreglo en RAM `contactSubmissions` de `POST /api/contact` en [server.ts](file:///d:/Codespace/Kindev/Trabajos/MHContabilidad/server.ts).
  - Actualizado `connect-src` en [vercel.json](file:///d:/Codespace/Kindev/Trabajos/MHContabilidad/vercel.json) (`https://*.supabase.co`), alineado `founder` en [index.html](file:///d:/Codespace/Kindev/Trabajos/MHContabilidad/index.html) con `Ing. Mónica Herrera`, y desinstalada la dependencia sin uso `@google/genai`.
- **Pruebas automatizadas**: Añadido [security.test.ts](file:///d:/Codespace/Kindev/Trabajos/MHContabilidad/scripts/security.test.ts) para `isValidIdentificacionFormat` y `matchesReferenceDocument`.
- **Enlaces legales en pie de página**: Actualizado [Footer.tsx](file:///d:/Codespace/Kindev/Trabajos/MHContabilidad/src/components/Footer.tsx) para dirigir "Privacidad" a `/privacidad` y "Términos" a `/terminos` (antes ambos apuntaban a `/contacto`).
- **Protección de PII en logs**: Eliminados `nombreCompleto` e `identificacion` del `console.log` en `POST /api/contact` ([server.ts](file:///d:/Codespace/Kindev/Trabajos/MHContabilidad/server.ts#L840)), registrando únicamente `folio` y `tipoConsulta`.

## [Unreleased] - 2026-12-01

### Añadido (Solo entorno local / prueba)
- **Prueba de Perseo Web embebido**: Añadida sección condicional (`isLocalEnv`: `import.meta.env.DEV` o `localhost`/`127.0.0.1`) en [OnlineServicesPage.tsx](file:///d:/Codespace/Kindev/Trabajos/MHContabilidad/src/pages/OnlineServicesPage.tsx) ubicada inmediatamente debajo del Hero y arriba de "Consulte sus Comprobantes y Estado Contable", con `<iframe>` hacia `siteConfig.systemUrl` (`https://tu-contabilidad.com/sistema`) y botón de respaldo **"Abrir sistema en nueva pestaña"**.

## [Unreleased] - 2026-11-21

### Eliminado
- Eliminado completamente el Panel Administrativo (`src/admin/`, [AdminPage.tsx](file:///d:/Codespace/Kindev/Trabajos/MHContabilidad/src/pages/AdminPage.tsx) y rutas `/admin`, `/admin/*` en [App.tsx](file:///d:/Codespace/Kindev/Trabajos/MHContabilidad/src/App.tsx)) junto con sus vistas, mocks y utilidades `jobie`.

### Seguridad
- **Validación de Dato Cruzado (LOPDP)**: Implementada verificación obligatoria de doble factor por conocimiento de comprobante (`identificacion` + `numeroDocumento` de mínimo 3 dígitos) en el servidor ([server.ts](file:///d:/Codespace/Kindev/Trabajos/MHContabilidad/server.ts)) y en el formulario web ([OnlineServicesPage.tsx](file:///d:/Codespace/Kindev/Trabajos/MHContabilidad/src/pages/OnlineServicesPage.tsx)). Bloquea con HTTP `403` (`CROSS_VALIDATION_REQUIRED` / `VERIFICATION_FAILED`) cualquier consulta sin comprobante válido asociado al RUC/Cédula.

### Añadido
- **Portal de Proveedores**: Implementación integral del módulo de autoservicio para proveedores en ruta `/portal-proveedores` y pestaña interactiva integrada en [OnlineServicesPage.tsx](file:///d:/Codespace/Kindev/Trabajos/MHContabilidad/src/pages/OnlineServicesPage.tsx).
- Soporte para 4 tipos de consultas para proveedores:
  1. Estado de Cuenta y Cuentas por Pagar (`proveedor_cxp`) con desglose de montos facturados, pagados y saldo pendiente.
  2. Historial de Pagos y Transferencias Recibidas (`proveedor_pagos`) con comprobantes de egreso y desglose de facturas canceladas.
  3. Comprobantes de Retención emitidos en compras (`proveedor_retenciones`) con clave de acceso SRI copiable.
  4. Facturas de Compra registradas y aprobadas (`proveedor_facturas`).
- Enlace en la navegación principal (`siteConfig.navLinks`) y soporte enrutado directo en `App.tsx` (`/portal-proveedores` y `/proveedores`).
- Caché en memoria con TTL de 10 minutos en [server.ts](file:///d:/Codespace/Kindev/Trabajos/MHContabilidad/server.ts) para optimizar consultas de 340 proveedores, 2,033 cuentas por pagar y 1,603 comprobantes de pago sin degradar el rendimiento del ERP Perseo.

## [1.0.0] - 2026-11-20

### Eliminado
- Eliminado completamente el Panel Administrativo (`src/admin/`, [AdminPage.tsx](file:///d:/Codespace/Kindev/Trabajos/MHContabilidad/src/pages/AdminPage.tsx) y rutas `/admin`, `/admin/*` en [App.tsx](file:///d:/Codespace/Kindev/Trabajos/MHContabilidad/src/App.tsx)) junto con sus vistas, mocks y utilidades `jobie`.

### Seguridad
- **Validación de Dato Cruzado (LOPDP)**: Implementada verificación obligatoria de doble factor por conocimiento de comprobante (`identificacion` + `numeroDocumento` de mínimo 3 dígitos) en el servidor ([server.ts](file:///d:/Codespace/Kindev/Trabajos/MHContabilidad/server.ts)) y en el formulario web ([OnlineServicesPage.tsx](file:///d:/Codespace/Kindev/Trabajos/MHContabilidad/src/pages/OnlineServicesPage.tsx)). Bloquea con HTTP `403` (`CROSS_VALIDATION_REQUIRED` / `VERIFICATION_FAILED`) cualquier consulta sin comprobante válido asociado al RUC/Cédula.

### Añadido
- Integración real con ERP Perseo Web (`https://tu-contabilidad.com`) mediante clave de API en backend Express (`server.ts`).
- Soporte para 8 tipos de consultas contables: Facturas Electrónicas, Comprobantes de Retención, Estado de Cuenta y Cartera, Guías de Remisión, Liquidaciones de Compra, Cobros y Pagos, Proformas y Pedidos.
- Visor web nativo interactivo en [OnlineServicesPage.tsx](file:///d:/Codespace/Kindev/Trabajos/MHContabilidad/src/pages/OnlineServicesPage.tsx) para renderizar tablas completas, desglose de detalles de productos, estados de autorización SRI con copia rápida de Claves de Acceso y métricas de cartera sin redirección a WhatsApp.
- Documento formal de propuesta técnica para el cliente en [Propuesta_Integracion_Perseo_MHContabilidad.docx](file:///d:/Codespace/Kindev/Trabajos/MHContabilidad/docs/Propuesta_Integracion_Perseo_MHContabilidad.docx).

### Cambiado
- [server.ts](file:///d:/Codespace/Kindev/Trabajos/MHContabilidad/server.ts): `/api/perseo/status` y `/api/perseo/query` adaptados para consultar endpoints reales (`/api/facturas_consulta`, `/api/consulta_cliente_estadocuenta`, `/api/clientes_consulta`, `/api/guias_remision_consulta`, `/api/consulta_cobros`, `/api/consulta_compras`) con filtrado por identificación y razón social.
- [perseoService.ts](file:///d:/Codespace/Kindev/Trabajos/MHContabilidad/src/services/perseoService.ts): Llamada directa a `/api/perseo/query` con tipado estricto y timeout de 15 segundos.
- [types/index.ts](file:///d:/Codespace/Kindev/Trabajos/MHContabilidad/src/types/index.ts): Ampliación de interfaces para respuestas estructuradas de Perseo.

### Corregido
- Resuelta ambigüedad de URL base de Perseo (`https://tu-contabilidad.com` en lugar del subpath `/sistema` que arrojaba 400 Bad Request).
- Corregido filtrado para clientes sin número telefónico registrado en el ERP utilizando búsqueda primaria por RUC/cédula.

### Eliminado
- Eliminado completamente el Panel Administrativo (`src/admin/`, [AdminPage.tsx](file:///d:/Codespace/Kindev/Trabajos/MHContabilidad/src/pages/AdminPage.tsx) y rutas `/admin`, `/admin/*` en [App.tsx](file:///d:/Codespace/Kindev/Trabajos/MHContabilidad/src/App.tsx)) junto con sus vistas, mocks y utilidades `jobie`.

### Seguridad
- Las credenciales y API Key de Perseo permanecen seguras exclusivamente en variables de entorno / servidor Express, sin exposición al frontend del cliente.

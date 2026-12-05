import express from 'express';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import { isValidIdentificacionFormat, matchesReferenceDocument } from './src/lib/securityValidation.js';

dotenv.config();

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = Number(process.env.PORT) || 3000;

app.use(express.json());

// Limitador de peticiones en memoria por IP (protege contra fuerza bruta en validación cruzada)
const rateLimitMap = new Map<string, { count: number; resetAt: number }>();

function checkRateLimit(ip: string, maxRequests = 12, windowMs = 60_000): boolean {
  const now = Date.now();
  const entry = rateLimitMap.get(ip);
  if (!entry || now > entry.resetAt) {
    rateLimitMap.set(ip, { count: 1, resetAt: now + windowMs });
    if (rateLimitMap.size > 5000) {
      for (const [k, v] of rateLimitMap) {
        if (now > v.resetAt) rateLimitMap.delete(k);
      }
    }
    return true;
  }
  if (entry.count >= maxRequests) return false;
  entry.count += 1;
  return true;
}

// Cache en memoria con deduplicación de peticiones simultáneas (inFlight) para no saturar Perseo ERP
interface MemoryCacheItem<T> {
  data: T | null;
  timestamp: number;
  inFlight: Promise<T> | null;
}
const perseoCache = {
  clientes: { data: null, timestamp: 0, inFlight: null } as MemoryCacheItem<any[]>,
  proveedores: { data: null, timestamp: 0, inFlight: null } as MemoryCacheItem<any[]>,
  pagos: { data: null, timestamp: 0, inFlight: null } as MemoryCacheItem<any[]>,
  compras: { data: null, timestamp: 0, inFlight: null } as MemoryCacheItem<any[]>,
};

const CACHE_TTL_MS = 10 * 60 * 1000; // 10 minutos

async function getCachedList(
  slot: MemoryCacheItem<any[]>,
  label: string,
  fetcher: () => Promise<any[]>
): Promise<any[]> {
  const now = Date.now();
  if (slot.data && now - slot.timestamp < CACHE_TTL_MS) {
    return slot.data;
  }
  if (slot.inFlight) {
    return slot.inFlight;
  }
  slot.inFlight = (async () => {
    try {
      const list = await fetcher();
      slot.data = list;
      slot.timestamp = Date.now();
      return list;
    } catch (err) {
      console.warn(`[Perseo Proxy] Error obteniendo ${label}:`, err);
      return slot.data || [];
    } finally {
      slot.inFlight = null;
    }
  })();
  return slot.inFlight;
}

async function getCachedClientes(baseUrl: string, apiKey: string): Promise<any[]> {
  return getCachedList(perseoCache.clientes, 'clientes', async () => {
    const cr = await fetch(`${baseUrl}/api/clientes_consulta`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ api_key: apiKey, clienteid: '', clientescodigo: '', identificacion: '', contenido: '' }),
    });
    const cj = await cr.json();
    return Array.isArray(cj.clientes) ? cj.clientes : [];
  });
}

async function getCachedProveedores(baseUrl: string, apiKey: string): Promise<any[]> {
  return getCachedList(perseoCache.proveedores, 'proveedores', async () => {
    const cr = await fetch(`${baseUrl}/api/proveedores_obtener`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ api_key: apiKey }),
    });
    const cj = await cr.json();
    return Array.isArray(cj.proveedores) ? cj.proveedores : [];
  });
}

async function getCachedPagos(baseUrl: string, apiKey: string): Promise<any[]> {
  return getCachedList(perseoCache.pagos, 'pagos', async () => {
    const cr = await fetch(`${baseUrl}/api/consulta_pagos`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ api_key: apiKey }),
    });
    const cj = await cr.json();
    return Array.isArray(cj.pagos) ? cj.pagos : [];
  });
}

async function getCachedCompras(baseUrl: string, apiKey: string): Promise<any[]> {
  return getCachedList(perseoCache.compras, 'compras', async () => {
    const cr = await fetch(`${baseUrl}/api/consulta_compras`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ api_key: apiKey }),
    });
    const cj = await cr.json();
    return Array.isArray(cj.compras) ? cj.compras : [];
  });
}

/**
 * 1. Endpoint de Verificación Segura de Estado de la API de Perseo
 * Protege las claves en el servidor sin exponerlas jamás al cliente
 */
app.get('/api/perseo/status', (_req, res) => {
  const baseUrl = process.env.PERSEO_API_BASE_URL || 'https://tu-contabilidad.com';
  const apiKey = process.env.PERSEO_API_KEY || '';
  const isConfigured = Boolean(baseUrl && apiKey);

  res.json({
    isConfigured,
    endpointUrl: isConfigured ? baseUrl : undefined,
    statusMessage: isConfigured
      ? 'Conexión activa y autenticada con el servidor Cloud de Perseo (Clientes y Proveedores).'
      : 'Credenciales API pendientes de provisión en el entorno seguro del servidor.',
    supportedOperations: [
      // Portal de Clientes
      'Consulta de facturas electrónicas y RIDE / XML',
      'Consulta de retenciones tributarias (ventas y compras)',
      'Consulta de estado de cuenta comercial y cartera de clientes (CxC)',
      'Consulta de guías de remisión electrónicas',
      'Consulta de liquidaciones de compra',
      'Consulta de cobros y abonos realizados',
      'Consulta de proformas y cotizaciones',
      'Consulta de pedidos',
      // Portal de Proveedores
      'Portal de Proveedores: Estado de cuenta y cuentas por pagar (CxP)',
      'Portal de Proveedores: Historial de pagos y transferencias recibidas',
      'Portal de Proveedores: Comprobantes de retención emitidos al proveedor',
      'Portal de Proveedores: Facturas de compra registradas y aprobadas',
    ],
    versionRequirement: 'Perseo Web v3 / API REST Cloud',
  });
});

/**
 * 2. Endpoint Proxy para Consultas a Perseo
 * Se ejecuta exclusivamente en backend protegiendo la API Key en el servidor
 */
app.post('/api/perseo/query', async (req, res) => {
  const clientIp = req.ip || req.socket.remoteAddress || 'unknown';
  if (!checkRateLimit(clientIp, 12, 60_000)) {
    return res.status(429).json({
      success: false,
      errorCode: 'RATE_LIMIT_EXCEEDED',
      message: 'Demasiadas consultas en poco tiempo. Espere un minuto antes de intentar nuevamente.',
    });
  }

  const { identificacion, tipoDocumento, tipoConsulta, portalTipo, periodo, fechaDesde, fechaHasta, numeroDocumento } = req.body;

  const baseUrl = (process.env.PERSEO_API_BASE_URL || 'https://tu-contabilidad.com').replace(/\/+$/, '');
  const apiKey = process.env.PERSEO_API_KEY || '';

  if (!baseUrl || !apiKey) {
    return res.status(412).json({
      success: false,
      errorCode: 'PERSEO_CREDENTIALS_PENDING',
      message: 'El servidor aún no cuenta con las credenciales de la API de Perseo configuradas.',
    });
  }

  const cleanId = (identificacion || '').trim().replace(/[-\s]/g, '');
  const cleanRefDoc = (numeroDocumento || '').trim();

  if (!cleanId) {
    return res.status(400).json({
      success: false,
      errorCode: 'IDENTIFICACION_REQUIRED',
      message: 'Por favor ingrese su número de identificación (RUC o Cédula).',
    });
  }

  const isPassport = tipoDocumento === 'PASAPORTE';
  if (isPassport ? !/^[A-Z0-9]{5,20}$/i.test(cleanId) : !isValidIdentificacionFormat(cleanId)) {
    return res.status(400).json({
      success: false,
      errorCode: 'INVALID_IDENTIFICACION',
      message: isPassport
        ? 'Ingrese un número de pasaporte válido (5 a 20 caracteres alfanuméricos).'
        : 'Ingrese una cédula (10 dígitos) o RUC (13 dígitos) válido y completo.',
    });
  }

  if (!cleanRefDoc || cleanRefDoc.length < 3) {
    return res.status(403).json({
      success: false,
      errorCode: 'CROSS_VALIDATION_REQUIRED',
      message:
        'Por seguridad y protección de datos (LOPDP), ingrese también el número de una factura o comprobante de referencia (mínimo 3 dígitos).',
    });
  }

  // Rango de fechas según periodo
  let fDesde = fechaDesde || '20200101';
  let fHasta = fechaHasta || '20291231';
  const currentYear = new Date().getFullYear().toString();

  if (periodo === '2026') {
    fDesde = '20260101';
    fHasta = '20261231';
  } else if (periodo === '2025') {
    fDesde = '20250101';
    fHasta = '20251231';
  } else if (periodo === 'ultimo_mes') {
    const d = new Date();
    d.setDate(d.getDate() - 30);
    const m = String(d.getMonth() + 1).padStart(2, '0');
    const day = String(d.getDate()).padStart(2, '0');
    fDesde = `${d.getFullYear()}${m}${day}`;
    fHasta = '20291231';
  } else if (!fechaDesde && !periodo) {
    // Por defecto año actual o histórico amplio
    fDesde = `${currentYear}0101`;
    fHasta = `${currentYear}1231`;
  }

  const isProveedor = portalTipo === 'proveedor' || (tipoConsulta && tipoConsulta.startsWith('proveedor_'));

  try {
    let matchedCliente: any = null;
    let matchedProveedor: any = null;

    if (isProveedor) {
      const allProveedores = await getCachedProveedores(baseUrl, apiKey);
      matchedProveedor = allProveedores.find((p: any) => String(p.identificacion || '').trim() === cleanId) || null;
    } else {
      const allClientes = await getCachedClientes(baseUrl, apiKey);
      matchedCliente = allClientes.find((c: any) => String(c.identificacion || '').trim() === cleanId) || null;
    }

    let resultData: any = null;
    let totalItems = 0;
    let isVerified = false;

    switch (tipoConsulta) {
      case 'facturacion': {
        const resp = await fetch(`${baseUrl}/api/facturas_consulta`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ api_key: apiKey, fechadesde: fDesde, fechahasta: fHasta }),
        });
        const json = await resp.json();
        let facturas: any[] = json.facturas || [];
        if (cleanId) {
          facturas = facturas.filter(f =>
            String(f.identificacion || '').trim() === cleanId ||
            (matchedCliente && f.clientesid === matchedCliente.clientesid)
          );
        }
        isVerified = facturas.some(f =>
          matchesReferenceDocument(cleanRefDoc, [
            f.secuencial,
            `${f.establecimiento}-${f.puntoemision}-${f.secuencial}`,
            f.claveacceso,
            f.numeroautorizacion,
          ])
        );
        totalItems = facturas.length;
        resultData = {
          facturas,
          total: totalItems,
        };
        break;
      }

      case 'retenciones': {
        // 1. Retenciones en ventas (de facturas de venta)
        const respFac = await fetch(`${baseUrl}/api/facturas_consulta`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ api_key: apiKey, fechadesde: fDesde, fechahasta: fHasta }),
        });
        const jsonFac = await respFac.json();
        let facList: any[] = jsonFac.facturas || [];
        if (cleanId) {
          facList = facList.filter(f =>
            String(f.identificacion || '').trim() === cleanId ||
            (matchedCliente && f.clientesid === matchedCliente.clientesid)
          );
        }

        const retencionesVentas = facList
          .filter(f => (f.totalretenidoiva > 0 || f.totalretenidorenta > 0 || f.autorizacionretencion || f.secuenciaretencion))
          .map(f => ({
            tipo: 'VENTA',
            secuencia: f.secuenciaretencion ? `${f.establecimientoretencion || '001'}-${f.puntoemisionretencion || '001'}-${f.secuenciaretencion}` : 'S/N',
            fechaEmision: f.emisionretencion || f.emision,
            autorizacion: f.autorizacionretencion || '',
            totalRenta: Number(f.totalretenidorenta || 0),
            totalIva: Number(f.totalretenidoiva || 0),
            total: Number(f.totalretenidorenta || 0) + Number(f.totalretenidoiva || 0),
            facturaAfectada: `${f.establecimiento}-${f.puntoemision}-${f.secuencial}`,
            clienteOProveedor: f.razonsocial,
            identificacion: f.identificacion,
          }));

        // 2. Retenciones en compras (emitidas a proveedores)
        let retencionesCompras: any[] = [];
        try {
          const respComp = await fetch(`${baseUrl}/api/consulta_compras`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ api_key: apiKey, fechainicio: fDesde, fechafin: fHasta, mostrarcxp: true }),
          });
          const jsonComp = await respComp.json();
          let compList: any[] = jsonComp.compras || [];
          if (cleanId) {
            compList = compList.filter(c => String(c.identificacion || '').trim() === cleanId);
          }
          retencionesCompras = compList
            .filter(c => (c.retenciontotal > 0 || c.retencionautorizacion || c.retencionsecuencia))
            .map(c => ({
              tipo: 'COMPRA',
              secuencia: c.retencionsecuencia ? `${c.retencionestablecimiento || '001'}-${c.retencionpuntoemision || '001'}-${c.retencionsecuencia}` : 'S/N',
              fechaEmision: c.retencionemision || c.emision,
              autorizacion: c.retencionautorizacion || '',
              totalRenta: Number(c.retenciontotalrenta || 0),
              totalIva: Number(c.retenciontotaliva || 0),
              total: Number(c.retenciontotal || 0),
              facturaAfectada: `${c.establecimiento}-${c.puntoemision}-${c.secuencia}`,
              clienteOProveedor: c.razonsocial,
              identificacion: c.identificacion,
            }));
        } catch (err) {
          console.warn('[Perseo Proxy] Error consultando retenciones compras:', err);
        }

        const allRetenciones = [...retencionesVentas, ...retencionesCompras];
        isVerified = allRetenciones.some(r =>
          matchesReferenceDocument(cleanRefDoc, [r.secuencia, r.facturaAfectada, r.autorizacion])
        );
        totalItems = allRetenciones.length;
        resultData = {
          retenciones: allRetenciones,
          total: totalItems,
        };
        break;
      }

      case 'estado_cuenta': {
        const resp = await fetch(`${baseUrl}/api/consulta_cliente_estadocuenta`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ api_key: apiKey, detallado: 1 }),
        });
        const json = await resp.json();
        let cxc: any[] = json.cxc || [];

        if (cleanId) {
          cxc = cxc.filter(c =>
            (matchedCliente && c.clientesid === matchedCliente.clientesid) ||
            (matchedCliente?.razonsocial && c.razonsocial?.toLowerCase() === matchedCliente.razonsocial.toLowerCase())
          );
        }

        const totalFacturado = cxc.reduce((acc, curr) => acc + Number(curr.valor || 0), 0);
        const totalSaldoPendiente = cxc.reduce((acc, curr) => acc + Number(curr.saldo || 0), 0);
        const totalAbonado = Math.max(0, totalFacturado - totalSaldoPendiente);

        isVerified = cxc.some(c => matchesReferenceDocument(cleanRefDoc, [c.secuencia]));
        totalItems = cxc.length;
        resultData = {
          cxc,
          total: totalItems,
          resumen: {
            totalFacturado: Number(totalFacturado.toFixed(2)),
            totalSaldoPendiente: Number(totalSaldoPendiente.toFixed(2)),
            totalAbonado: Number(totalAbonado.toFixed(2)),
          },
        };
        break;
      }

      case 'guias_remision': {
        const resp = await fetch(`${baseUrl}/api/guias_remision_consulta`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ api_key: apiKey }),
        });
        const json = await resp.json();
        let guias: any[] = json.guias || [];

        if (cleanId) {
          guias = guias.filter(g =>
            String(g.identificacioncliente || '').trim() === cleanId ||
            String(g.identificaciontransportista || '').trim() === cleanId ||
            (matchedCliente?.razonsocial && g.nombrecliente?.toLowerCase() === matchedCliente.razonsocial.toLowerCase())
          );
        }

        isVerified = guias.some(g =>
          matchesReferenceDocument(cleanRefDoc, [
            g.secuencialguia,
            `${g.establecimientoguia}-${g.puntoemisionguia}-${g.secuencialguia}`,
            g.secuencialfactura,
            `${g.establecimientofactura}-${g.puntoemisionfactura}-${g.secuencialfactura}`,
            g.autorizacion,
          ])
        );
        totalItems = guias.length;
        resultData = {
          guias,
          total: totalItems,
        };
        break;
      }

      case 'liquidaciones': {
        const respComp = await fetch(`${baseUrl}/api/consulta_compras`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ api_key: apiKey, fechainicio: fDesde, fechafin: fHasta, mostrarcxp: true }),
        });
        const jsonComp = await respComp.json();
        let compList: any[] = jsonComp.compras || [];

        // Filtrar liquidaciones (sri_documentoscodigo === '03' o secuenciasid_liquidacion)
        let liquidaciones = compList.filter(c =>
          c.sri_documentoscodigo === '03' ||
          (c.secuenciasid_liquidacion && c.secuenciasid_liquidacion > 0) ||
          c.concepto?.toLowerCase().includes('liquidacion')
        );

        if (cleanId) {
          liquidaciones = liquidaciones.filter(l => String(l.identificacion || '').trim() === cleanId);
        }

        isVerified = liquidaciones.some(l =>
          matchesReferenceDocument(cleanRefDoc, [
            l.secuencia,
            `${l.establecimiento}-${l.puntoemision}-${l.secuencia}`,
            l.liq_claveacceso,
            l.autorizacion,
          ])
        );
        totalItems = liquidaciones.length;
        resultData = {
          liquidaciones,
          total: totalItems,
        };
        break;
      }

      case 'cobros': {
        const resp = await fetch(`${baseUrl}/api/consulta_cobros`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ api_key: apiKey, fechadesde: fDesde, fechahasta: fHasta }),
        });
        const json = await resp.json();
        let cobros: any[] = json.cobros || [];

        if (cleanId && matchedCliente) {
          cobros = cobros.filter(cb =>
            cb.clientesid === matchedCliente.clientesid ||
            (matchedCliente.razonsocial && cb.concepto?.toLowerCase().includes(matchedCliente.razonsocial.toLowerCase()))
          );
        } else {
          cobros = [];
        }

        isVerified = cobros.some(cb =>
          matchesReferenceDocument(cleanRefDoc, [
            cb.cobroscodigo,
            ...(cb.documentos || []).map((d: any) => d.secuencia),
          ])
        );
        totalItems = cobros.length;
        resultData = {
          cobros,
          total: totalItems,
        };
        break;
      }

      case 'proformas': {
        const resp = await fetch(`${baseUrl}/api/proformas_obtener`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ api_key: apiKey, fecha_desde: fDesde, fecha_hasta: fHasta }),
        });
        const json = await resp.json();
        let proformas: any[] = json.proformas || [];
        if (cleanId) {
          proformas = proformas.filter(p =>
            String(p.identificacion || '').trim() === cleanId ||
            (matchedCliente && p.clientesid === matchedCliente.clientesid)
          );
        }
        isVerified = proformas.some(p =>
          matchesReferenceDocument(cleanRefDoc, [p.proformascodigo, p.secuencia, p.proformasid])
        );
        totalItems = proformas.length;
        resultData = {
          proformas,
          total: totalItems,
        };
        break;
      }

      case 'pedidos': {
        const resp = await fetch(`${baseUrl}/api/pedidos_consulta`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ api_key: apiKey, fecha_desde: fDesde, fecha_hasta: fHasta }),
        });
        const json = await resp.json();
        let pedidos: any[] = json.pedidos || [];
        if (cleanId) {
          pedidos = pedidos.filter(p =>
            String(p.identificacion || '').trim() === cleanId ||
            (matchedCliente && p.clientesid === matchedCliente.clientesid)
          );
        }
        isVerified = pedidos.some(p =>
          matchesReferenceDocument(cleanRefDoc, [p.pedidoscodigo, p.secuencia, p.pedidosid])
        );
        totalItems = pedidos.length;
        resultData = {
          pedidos,
          total: totalItems,
        };
        break;
      }

      // --- CASOS PARA EL PORTAL DE PROVEEDORES ---
      case 'proveedor_cxp': {
        const payload: any = { api_key: apiKey };
        if (matchedProveedor?.proveedoresid) {
          payload.proveedoresid = matchedProveedor.proveedoresid;
        }
        const resp = await fetch(`${baseUrl}/api/consulta_estadocuenta_proveedor`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify(payload),
        });
        const json = await resp.json();
        let cxp: any[] = json.cxp || [];

        if (cleanId && matchedProveedor) {
          cxp = cxp.filter(
            c =>
              c.proveedoresid === matchedProveedor.proveedoresid ||
              (matchedProveedor.razonsocial && c.razonsocial?.toLowerCase() === matchedProveedor.razonsocial.toLowerCase())
          );
        } else {
          cxp = [];
        }

        const totalFacturado = cxp.reduce((acc, curr) => acc + Math.abs(Number(curr.valor || 0)), 0);
        const totalSaldoPendiente = cxp.reduce((acc, curr) => acc + Math.abs(Number(curr.saldo || 0)), 0);
        const totalPagado = Math.max(0, totalFacturado - totalSaldoPendiente);

        isVerified = cxp.some(c => matchesReferenceDocument(cleanRefDoc, [c.secuencia]));
        totalItems = cxp.length;
        resultData = {
          cxp,
          total: totalItems,
          resumen: {
            totalFacturado: Number(totalFacturado.toFixed(2)),
            totalSaldoPendiente: Number(totalSaldoPendiente.toFixed(2)),
            totalPagado: Number(totalPagado.toFixed(2)),
          },
        };
        break;
      }

      case 'proveedor_pagos': {
        const pagosAll = await getCachedPagos(baseUrl, apiKey);
        let pagos = pagosAll;

        if (cleanId && matchedProveedor) {
          pagos = pagos.filter(
            p =>
              p.clientesid === matchedProveedor.proveedoresid ||
              (matchedProveedor.razonsocial && p.concepto?.toLowerCase().includes(matchedProveedor.razonsocial.toLowerCase()))
          );
        } else {
          pagos = [];
        }

        const totalPagado = pagos.reduce((acc, curr) => acc + Number(curr.importeTotal || 0), 0);
        isVerified = pagos.some(p =>
          matchesReferenceDocument(cleanRefDoc, [
            p.cobroscodigo,
            ...(p.documentos || []).map((d: any) => d.secuencia),
          ])
        );
        totalItems = pagos.length;
        resultData = {
          pagos,
          total: totalItems,
          resumen: {
            totalFacturado: Number(totalPagado.toFixed(2)),
            totalSaldoPendiente: 0,
            totalPagado: Number(totalPagado.toFixed(2)),
          },
        };
        break;
      }

      case 'proveedor_retenciones': {
        const comprasAll = await getCachedCompras(baseUrl, apiKey);
        let compras = comprasAll;

        if (cleanId) {
          compras = compras.filter(
            c =>
              (matchedProveedor && c.proveedoresid === matchedProveedor.proveedoresid) ||
              String(c.identificacion || '').trim() === cleanId
          );
        }

        const retenciones: any[] = [];
        for (const comp of compras) {
          if (comp.retenciontotal > 0 || comp.retencionsecuencia) {
            retenciones.push({
              tipo: 'COMPRA',
              secuencia: `${comp.retencionestablecimiento || '001'}-${comp.retencionpuntoemision || '001'}-${comp.retencionsecuencia || ''}`,
              fechaEmision: comp.retencionemision || comp.emision,
              autorizacion: comp.retencionautorizacion || comp.autorizacion,
              totalRenta: Number(comp.retenciontotalrenta || 0),
              totalIva: Number(comp.retenciontotaliva || 0),
              total: Number(comp.retenciontotal || 0),
              facturaAfectada: `${comp.establecimiento || ''}-${comp.puntoemision || ''}-${comp.secuencia || ''}`,
              clienteOProveedor: comp.razonsocial || matchedProveedor?.razonsocial || '',
              identificacion: comp.identificacion || matchedProveedor?.identificacion || cleanId,
            });
          }
        }

        isVerified = retenciones.some(r =>
          matchesReferenceDocument(cleanRefDoc, [r.secuencia, r.facturaAfectada, r.autorizacion])
        );
        totalItems = retenciones.length;
        resultData = {
          retenciones,
          total: totalItems,
        };
        break;
      }

      case 'proveedor_facturas': {
        const comprasAll = await getCachedCompras(baseUrl, apiKey);
        let facturasCompra = comprasAll;

        if (cleanId) {
          facturasCompra = facturasCompra.filter(
            c =>
              (matchedProveedor && c.proveedoresid === matchedProveedor.proveedoresid) ||
              String(c.identificacion || '').trim() === cleanId
          );
        }

        const facturas = facturasCompra.map(c => ({
          facturasid: c.comprasid,
          establecimiento: c.establecimiento,
          puntoemision: c.puntoemision,
          secuencial: c.secuencia,
          emision: c.emision,
          vence: c.vence,
          razonsocial: c.razonsocial || matchedProveedor?.razonsocial || '',
          identificacion: c.identificacion || matchedProveedor?.identificacion || '',
          subtotal: Number(c.subtotal || 0),
          subtotalconiva: Number(c.subtotalconiva || 0),
          subtotalsiniva: Number(c.subtotalsiniva || 0),
          total_iva: Number(c.total_iva || 0),
          total: Number(c.total || 0),
          claveacceso: c.autorizacion || '',
          numeroautorizacion: c.autorizacion || '',
          concepto: c.concepto || '',
          facturasd: { detalles: c.comprasd || [] },
        }));

        isVerified = facturas.some(f =>
          matchesReferenceDocument(cleanRefDoc, [
            f.secuencial,
            `${f.establecimiento}-${f.puntoemision}-${f.secuencial}`,
            f.claveacceso,
            f.numeroautorizacion,
          ])
        );
        totalItems = facturas.length;
        resultData = {
          facturas,
          total: totalItems,
        };
        break;
      }

      default:
        return res.status(400).json({
          success: false,
          errorCode: 'INVALID_QUERY_TYPE',
          message: `El tipo de consulta "${tipoConsulta}" no es válido.`,
        });
    }

    if (!isVerified) {
      return res.status(403).json({
        success: false,
        errorCode: 'VERIFICATION_FAILED',
        message:
          'Validación de seguridad fallida: el número de factura o comprobante de referencia no coincide con los registros asociados a esta identificación en el periodo seleccionado.',
        timestamp: new Date().toISOString(),
      });
    }

    return res.json({
      success: true,
      tipoConsulta,
      portalTipo: isProveedor ? 'proveedor' : 'cliente',
      periodo: periodo || 'historico',
      matchedCliente: matchedCliente
        ? {
            id: matchedCliente.clientesid,
            razonSocial: matchedCliente.razonsocial,
            identificacion: matchedCliente.identificacion,
            email: matchedCliente.email,
            telefono: matchedCliente.telefono1,
            direccion: matchedCliente.direccion,
          }
        : null,
      matchedProveedor: matchedProveedor
        ? {
            id: matchedProveedor.proveedoresid,
            razonSocial: matchedProveedor.razonsocial,
            nombreComercial: matchedProveedor.nombrescomercial,
            identificacion: matchedProveedor.identificacion,
            direccion: matchedProveedor.direccion,
            telefono: matchedProveedor.telefono1,
          }
        : null,
      total: totalItems,
      result: resultData,
      timestamp: new Date().toISOString(),
    });
  } catch (error) {
    console.error('[Perseo Proxy Error]:', error);
    return res.status(502).json({
      success: false,
      errorCode: 'PERSEO_COMMUNICATION_ERROR',
      message: error instanceof Error ? error.message : 'Fallo en la comunicación con la API de Perseo',
    });
  }
});

/**
 * 3. Endpoint de Registro de Contacto
 */
app.post('/api/contact', (req, res) => {
  const clientIp = req.ip || req.socket.remoteAddress || 'unknown';
  if (!checkRateLimit(clientIp, 10, 60_000)) {
    return res.status(429).json({
      success: false,
      message: 'Demasiadas solicitudes en poco tiempo. Intente nuevamente en un minuto.',
    });
  }

  const { nombreCompleto, identificacion, email, tipoConsulta, folio } = req.body;

  if (!nombreCompleto || !email || !identificacion) {
    return res.status(400).json({ success: false, message: 'Campos requeridos incompletos' });
  }

  const assignedFolio = folio || `MH-${Date.now().toString().slice(-6)}`;
  // Registro sin estado ni PII en memoria: la atención continúa por WhatsApp
  console.log(`[MH Contabilidad] Solicitud de asesoría procesada: Folio ${assignedFolio} (${tipoConsulta || 'General'})`);

  return res.json({
    success: true,
    folio: assignedFolio,
    message: 'Solicitud procesada correctamente. Continúe por el canal de WhatsApp de MH Contabilidad.',
  });
});

// Configuración de Vite o archivos estáticos
async function startServer() {
  const isProduction = process.env.NODE_ENV === 'production';

  if (!isProduction) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);

    // Fallback para rutas de cliente en desarrollo
    app.use('*', async (req, res, next) => {
      const url = req.originalUrl;
      if (url.startsWith('/api')) {
        return next();
      }
      try {
        const fs = await import('fs/promises');
        let template = await fs.readFile(path.resolve(__dirname, 'index.html'), 'utf-8');
        template = await vite.transformIndexHtml(url, template);
        res.status(200).set({ 'Content-Type': 'text/html' }).end(template);
      } catch (e) {
        next(e);
      }
    });
  } else {
    app.use(express.static(path.resolve(__dirname, 'dist')));
    app.get('*', (_req, res) => {
      res.sendFile(path.resolve(__dirname, 'dist', 'index.html'));
    });
  }

  const server = app.listen(PORT, '0.0.0.0', () => {
    console.log(`\n  ======================================================`);
    console.log(`  🚀 [MH Contabilidad] Servidor ejecutándose correctamente:`);
    console.log(`  ➜ Local:   http://localhost:${PORT}/`);
    console.log(`  ➜ Red:     http://127.0.0.1:${PORT}/`);
    console.log(`  ======================================================\n`);
  });

  server.on('error', (err: any) => {
    if (err.code === 'EADDRINUSE') {
      console.error(`\n❌ [Error] El puerto ${PORT} ya se encuentra ocupado.`);
      console.error(`Cierre la instancia anterior o ejecute con otro puerto, ejemplo: $env:PORT="3001"; npm run dev\n`);
    } else {
      console.error('Error al iniciar el servidor:', err);
    }
  });
}

startServer();

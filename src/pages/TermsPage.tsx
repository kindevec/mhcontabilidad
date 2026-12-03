import React from 'react';
import { Link } from 'react-router-dom';
import { Scale, ShieldAlert, FileText, ArrowLeft } from 'lucide-react';
import { siteConfig } from '../data/siteConfig';

export const TermsPage: React.FC = () => {
  return (
    <div className="bg-white min-h-screen">
      {/* Cabecera */}
      <section className="bg-[#005BB2] text-white pt-28 pb-12 sm:pt-32 sm:pb-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-xs sm:text-sm font-medium text-blue-100 hover:text-white mb-6 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Volver al inicio</span>
          </Link>
          <div className="flex items-center gap-3 mb-3">
            <Scale className="w-7 h-7 text-[#FC6412]" />
            <span className="text-xs font-bold uppercase tracking-wider text-blue-100">
              Condiciones del Servicio · Ecuador
            </span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-bold tracking-tight">
            Términos y Condiciones de Uso
          </h1>
          <p className="mt-3 text-sm sm:text-base text-blue-100 max-w-2xl">
            Reglas de acceso y uso del portal informativo, formularios de contacto y módulo de consultas en línea de{' '}
            {siteConfig.companyName}.
          </p>
        </div>
      </section>

      {/* Contenido */}
      <section className="py-12 sm:py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8 text-sm sm:text-base text-slate-700 leading-relaxed">
          <div className="space-y-3">
            <h2 className="text-lg sm:text-xl font-bold text-[#172B3A]">1. Identificación del titular del sitio</h2>
            <p>
              Este portal es operado por <strong>{siteConfig.tradeName}</strong> (Representante: {siteConfig.representative}),
              con domicilio en {siteConfig.location.address}, {siteConfig.location.city}, {siteConfig.location.country}, y correo
              de contacto{' '}
              <a href={`mailto:${siteConfig.email.general}`} className="text-[#005BB2] font-semibold hover:underline">
                {siteConfig.email.general}
              </a>
              .
            </p>
          </div>

          <div className="space-y-3">
            <h2 className="text-lg sm:text-xl font-bold text-[#172B3A]">2. Uso permitido del portal y consultas en línea</h2>
            <ul className="list-disc pl-5 space-y-1.5">
              <li>
                El contenido informativo sobre servicios contables, tributarios, laborales y de firma electrónica tiene carácter
                orientativo y no sustituye una asesoría profesional formal contratada.
              </li>
              <li>
                El acceso al <strong>Portal de Clientes y Proveedores</strong> está restringido exclusivamente a titulares
                autorizados o representantes legítimos de los documentos consultados, quienes deben ingresar su identificación
                (cédula o RUC) y un comprobante de referencia válido.
              </li>
              <li>
                Queda prohibido intentar acceder a información de terceros, automatizar consultas masivas o interferir con la
                disponibilidad del portal y su conexión con el sistema contable Perseo.
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            <h2 className="text-lg sm:text-xl font-bold text-[#172B3A]">3. Exactitud de la información y disponibilidad</h2>
            <p>
              La información mostrada en el módulo de consultas en línea proviene directamente de los registros sincronizados con el
              sistema contable Perseo. Ante cualquier discrepancia contable o tributaria, prevalecerán los comprobantes autorizados
              por el Servicio de Rentas Internas (SRI) y los registros oficiales de la firma.
            </p>
          </div>

          <div className="p-4 sm:p-5 rounded-xl bg-amber-50/70 border border-amber-200 flex items-start gap-3">
            <ShieldAlert className="w-5 h-5 text-amber-700 shrink-0 mt-0.5" />
            <div className="text-xs sm:text-sm text-slate-700">
              <strong className="text-[#172B3A]">Propiedad intelectual:</strong> Los textos, marcas, logotipos y diseño visual de{' '}
              {siteConfig.companyName} pertenecen a su respectivo titular y no pueden reproducirse sin autorización previa.
            </div>
          </div>

          <div className="space-y-3">
            <h2 className="text-lg sm:text-xl font-bold text-[#172B3A]">4. Protección de datos y legislación aplicable</h2>
            <p>
              El tratamiento de los datos ingresados en este sitio se rige por nuestra{' '}
              <Link to="/privacidad" className="text-[#005BB2] font-semibold hover:underline">
                Política de Privacidad
              </Link>{' '}
              y por las leyes vigentes de la República del Ecuador, incluida la Ley Orgánica de Protección de Datos Personales
              (LOPDP).
            </p>
          </div>

          <div className="pt-6 border-t border-slate-200 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-500">
            <div className="flex items-center gap-2">
              <FileText className="w-4 h-4 text-[#005BB2]" />
              <span>Última actualización: Diciembre 2026</span>
            </div>
            <Link to="/privacidad" className="text-[#005BB2] font-semibold hover:underline">
              Ver Política de Privacidad
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
};

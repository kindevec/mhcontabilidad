import React from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, Lock, Mail, FileText, ArrowLeft } from 'lucide-react';
import { siteConfig } from '../data/siteConfig';

export const PrivacyPage: React.FC = () => {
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
            <ShieldCheck className="w-7 h-7 text-[#FC6412]" />
            <span className="text-xs font-bold uppercase tracking-wider text-blue-100">
              Protección de Datos Personales · LOPDP Ecuador
            </span>
          </div>
          <h1 className="text-2xl sm:text-4xl font-bold tracking-tight">
            Política de Privacidad y Tratamiento de Datos
          </h1>
          <p className="mt-3 text-sm sm:text-base text-blue-100 max-w-2xl">
            Información transparente sobre cómo {siteConfig.companyName} recopila, utiliza y protege sus datos
            personales conforme a la Ley Orgánica de Protección de Datos Personales (LOPDP) del Ecuador y su Reglamento General.
          </p>
        </div>
      </section>

      {/* Contenido */}
      <section className="py-12 sm:py-16">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8 text-sm sm:text-base text-slate-700 leading-relaxed">
          <div className="p-4 sm:p-5 rounded-xl bg-blue-50/70 border border-blue-100 flex items-start gap-3">
            <Lock className="w-5 h-5 text-[#005BB2] shrink-0 mt-0.5" />
            <div className="text-xs sm:text-sm text-slate-700">
              <strong className="text-[#172B3A]">Responsable del tratamiento:</strong> {siteConfig.tradeName} (Representante:{' '}
              {siteConfig.representative}). Domicilio: {siteConfig.location.address}, {siteConfig.location.city},{' '}
              {siteConfig.location.country}. Correo de contacto y privacidad:{' '}
              <a href={`mailto:${siteConfig.email.general}`} className="text-[#005BB2] font-semibold hover:underline">
                {siteConfig.email.general}
              </a>
              .
            </div>
          </div>

          <div className="space-y-3">
            <h2 className="text-lg sm:text-xl font-bold text-[#172B3A]">1. Datos personales que tratamos</h2>
            <p>A través de nuestro portal web tratamos únicamente los datos necesarios para cada funcionalidad:</p>
            <ul className="list-disc pl-5 space-y-1.5">
              <li>
                <strong>Formulario de contacto y asesoría:</strong> nombre completo, número de identificación (cédula o RUC),
                correo electrónico, teléfono, tipo de consulta y mensaje.
              </li>
              <li>
                <strong>Portal de Clientes y Proveedores:</strong> número de identificación (cédula o RUC) y número de comprobante
                o factura de referencia para validación de titularidad (dato cruzado) y consulta de documentos contables.
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            <h2 className="text-lg sm:text-xl font-bold text-[#172B3A]">2. Finalidades y base de legitimación</h2>
            <ul className="list-disc pl-5 space-y-1.5">
              <li>
                <strong>Atención de consultas y cotizaciones:</strong> responder solicitudes enviadas por el usuario y canalizar la
                atención comercial o contable, incluido el enlace directo hacia WhatsApp cuando el usuario lo envía.
              </li>
              <li>
                <strong>Acceso a información contable y tributaria:</strong> verificar la identidad del titular mediante validación
                cruzada y mostrar sus comprobantes, retenciones, pagos o estado de cuenta vinculados al sistema ERP Perseo.
              </li>
              <li>
                <strong>Base legal:</strong> consentimiento del titular al enviar formularios de contacto, ejecución de medidas
                precontractuales o contractuales de servicios contables, y cumplimiento de obligaciones legales y tributarias en Ecuador.
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            <h2 className="text-lg sm:text-xl font-bold text-[#172B3A]">3. Destinatarios, almacenamiento y seguridad</h2>
            <ul className="list-disc pl-5 space-y-1.5">
              <li>
                Las consultas del Portal de Clientes y Proveedores se procesan a través de un servidor intermediario seguro hacia el
                sistema contable Perseo ERP sin exponer credenciales en el navegador del usuario y manteniendo una caché temporal en
                memoria de hasta 10 minutos para optimizar el rendimiento.
              </li>
              <li>
                Las solicitudes de contacto generan un folio de seguimiento y, si el usuario completa el envío, abren el canal de
                atención vía WhatsApp.
              </li>
              <li>
                Este sitio no utiliza cookies publicitarias ni rastreadores analíticos de terceros. Solo carga recursos técnicos
                esenciales para su funcionamiento y tipografía web.
              </li>
            </ul>
          </div>

          <div className="space-y-3">
            <h2 className="text-lg sm:text-xl font-bold text-[#172B3A]">4. Conservación de los datos</h2>
            <p>
              Los datos se conservan únicamente durante el tiempo necesario para atender su consulta, prestar el servicio contable
              contratado y cumplir los plazos legales y tributarios aplicables conforme a la normativa ecuatoriana vigente.
            </p>
          </div>

          <div className="space-y-3">
            <h2 className="text-lg sm:text-xl font-bold text-[#172B3A]">5. Derechos del titular (ARCO+)</h2>
            <p>
              Conforme a la LOPDP, usted puede ejercer sus derechos de <strong>acceso, rectificación, actualización, eliminación,
              oposición, portabilidad y suspensión</strong> del tratamiento enviando una solicitud a{' '}
              <a href={`mailto:${siteConfig.email.general}`} className="text-[#005BB2] font-semibold hover:underline">
                {siteConfig.email.general}
              </a>{' '}
              o comunicándose al{' '}
              <a href={`tel:${siteConfig.phone.international}`} className="text-[#005BB2] font-semibold hover:underline">
                {siteConfig.phone.display}
              </a>
              , indicando su nombre completo, número de cédula/RUC y el derecho que desea ejercer. Si considera que su solicitud no ha
              sido atendida adecuadamente, puede acudir ante la Superintendencia de Protección de Datos Personales (SPDP) del Ecuador.
            </p>
          </div>

          <div className="pt-6 border-t border-slate-200 flex flex-wrap items-center justify-between gap-4 text-xs text-slate-500">
            <div className="flex items-center gap-2">
              <FileText className="w-4 h-4 text-[#005BB2]" />
              <span>Última actualización: Diciembre 2026</span>
            </div>
            <div className="flex items-center gap-4">
              <Link to="/terminos" className="text-[#005BB2] font-semibold hover:underline">
                Ver Términos de Uso
              </Link>
              <Link to="/contacto" className="inline-flex items-center gap-1 text-[#FC6412] font-semibold hover:underline">
                <Mail className="w-3.5 h-3.5" />
                <span>Contacto</span>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

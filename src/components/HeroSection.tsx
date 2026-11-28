import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { WhatsAppIcon } from './WhatsAppIcon';
import { siteConfig } from '../data/siteConfig';
import mhHeroBannerImg from '../assets/images/mh_hero_inicio.webp';
import mhHeroBannerMobileImg from '../assets/images/mh_hero_inicio_mobile.webp';

export const HeroSection: React.FC = () => {
  const whatsappUrl = `https://wa.me/${siteConfig.phone.whatsappNumber}?text=${encodeURIComponent('Hola Ing. Mónica Herrera / MH Contabilidad, deseo cotizar una asesoría contable y tributaria personalizada.')}`;

  return (
    <section
      className="relative w-full overflow-hidden bg-[#0A131F] md:min-h-[560px] lg:min-h-[620px] xl:min-h-[660px] 2xl:min-h-[700px]"
      aria-label="Presentación principal de MH Contabilidad"
    >
      {/* ============================================================== */}
      {/* VISTA MÓVIL (< md): Textos y dos botones centrados dentro del bloque azul */}
      {/* ============================================================== */}
      <div className="md:hidden flex flex-col w-full bg-[#0A131F]">
        {/* Contenedor azul superior: aloja holgadamente textos y botones centrados */}
        <div className="w-full px-5 pt-20 xs:pt-24 pb-7 space-y-3.5 text-center flex flex-col items-center justify-center z-10">
          <h1 className="text-2xl xs:text-3xl font-black text-white tracking-tight leading-tight text-center text-balance">
            <span className="block">Tu Respaldo Contable</span>
            <span className="text-[#38BDF8] block mt-1">Tu Impulso Estratégico</span>
          </h1>



          <div className="pt-2 w-full flex justify-center items-center gap-2.5 xs:gap-3 flex-wrap">
            <a
              href={whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold text-white bg-[#FC6412] hover:bg-[#e05308] hover:-translate-y-0.5 active:translate-y-0 shadow-md hover:shadow-lg transition-all duration-200"
            >
              <WhatsAppIcon className="w-4 h-4 shrink-0" />
              <span>Cotizar Asesoría</span>
            </a>
            <Link
              to="/servicios"
              className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold text-white bg-[#FC6412] hover:bg-[#e05308] hover:-translate-y-0.5 active:translate-y-0 shadow-md hover:shadow-lg transition-all duration-200"
            >
              <span>Conocer Servicios</span>
              <ArrowRight className="w-4 h-4 shrink-0" />
            </Link>
          </div>
        </div>

        {/* Línea divisoria naranja */}
        <div className="w-full h-1 bg-[#FC6412] relative z-10" />

        {/* Imagen inferior en móvil: muestra el banner completo al 100% (logos inferiores y manos) */}
        <div className="w-full relative overflow-hidden bg-white">
          <img
            src={mhHeroBannerMobileImg}
            alt="Servicios tributarios en Ecuador - MH Contabilidad"
            className="w-full h-auto block select-none"
            loading="eager"
            fetchPriority="high"
            decoding="async"
          />
        </div>
      </div>

      {/* ============================================================== */}
      {/* VISTA DESKTOP (md+): 100% idéntica e inalterada */}
      {/* ============================================================== */}
      <div className="hidden md:block">
        {/* Fondo Geométrico en Diagonal con Aristas Facetadas estilo Active Business Growth */}
        <div className="absolute inset-0 w-full h-full pointer-events-none z-0 overflow-hidden" aria-hidden="true">
          {/* Imagen adaptada que rellena el espacio derecho ocupando todo el área sin filos vacíos */}
          <div className="absolute inset-y-0 right-0 w-[74%] lg:w-[75%] xl:w-[76%] 2xl:w-[74%] overflow-hidden">
            <img
              src={mhHeroBannerImg}
              alt="Servicios tributarios en Ecuador - MH Contabilidad"
              className="w-full h-full object-cover object-[right_bottom] pt-[52px] lg:pt-[64px] bg-[#E2E8F0] select-none filter brightness-[0.98]"
              loading="eager"
              fetchPriority="high"
              decoding="async"
            />
          </div>

          {/* Versión SVG vectorizada responsiva con línea divisora recta y bordes geométricos continuos */}
          <svg
            viewBox="0 0 1000 650"
            preserveAspectRatio="none"
            className="absolute inset-0 w-full h-full"
          >
            {/* Faceta superior derecha con ribete naranja perimetral completo */}
            <polygon points="930,0 1000,0 1000,160 965,120" fill="#005BB2" opacity="0.95" />
            <polygon points="924,0 930,0 965,120 1000,160 1000,168 958,124" fill="#FC6412" />

            {/* Faceta inferior derecha con ribete naranja perimetral completo */}
            <polygon points="900,650 1000,650 1000,585 950,615" fill="#005BB2" opacity="0.95" />
            <polygon points="894,650 900,650 950,615 1000,585 1000,577 944,609" fill="#FC6412" />

            {/* Polígono oscuro principal izquierdo (#0A131F) */}
            <polygon
              points="0,0 305,0 445,650 0,650"
              fill="#0A131F"
            />

            {/* Franja continua azul a lo largo de toda la diagonal recta */}
            <polygon
              points="311,0 331,0 471,650 451,650"
              fill="#005BB2"
            />

            {/* Franja continua naranja MH completa, nítida e ininterrumpida de extremo a extremo */}
            <polygon
              points="305,0 311,0 451,650 445,650"
              fill="#FC6412"
            />

            {/* Faceta de acento inferior izquierda */}
            <polygon points="0,540 60,650 0,650" fill="#005BB2" />
            <polygon points="0,534 6,540 66,650 60,650" fill="#FC6412" />
          </svg>
        </div>

        <div className="relative z-10 max-w-[1600px] w-full mx-auto px-4 sm:px-6 lg:px-8 xl:px-12">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-6 lg:gap-8 xl:gap-10 items-center min-h-[560px] lg:min-h-[620px] xl:min-h-[660px] 2xl:min-h-[700px]">
            
            {/* Columna Izquierda: Información oficial centrada sobre el fondo oscuro con holgura respecto a la diagonal */}
            <div className="md:col-span-6 lg:col-span-5 xl:col-span-5 pt-28 md:pt-30 lg:pt-32 pb-8 md:pb-12 lg:pb-16 space-y-4 sm:space-y-5 text-center flex flex-col items-center justify-center max-w-lg lg:max-w-xl xl:max-w-2xl mx-auto md:mx-0 md:-translate-x-6 lg:-translate-x-9 xl:-translate-x-12 2xl:-translate-x-14">
              {/* Título Principal con salto de línea tras 'Contable' */}
              <h1 className="text-2xl xs:text-[26px] sm:text-3xl md:text-[clamp(1.6rem,2.1vw,2.5rem)] font-black text-white tracking-tight leading-[1.16] text-center text-balance">
                <span className="block">Tu Respaldo Contable</span>
                <span className="text-[#38BDF8] block mt-1 sm:mt-2">Tu Impulso Estratégico</span>
              </h1>

              <p className="text-xs sm:text-sm md:text-base text-slate-300 leading-relaxed max-w-lg lg:max-w-xl mx-auto text-center text-pretty">
                Asesoría contable y financiera para autónomos, pymes y empresas en Ecuador, con protección tributaria y cumplimiento riguroso ante el SRI.
              </p>

              <div className="pt-4 w-full flex flex-wrap items-center justify-center gap-3">
                <a
                  href={whatsappUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center justify-center gap-2 px-4 sm:px-5 py-2.5 sm:py-3 rounded-xl text-xs sm:text-sm font-bold text-white bg-[#FC6412] hover:bg-[#e05308] hover:-translate-y-0.5 active:translate-y-0 shadow-md hover:shadow-lg transition-all duration-200 shrink-0"
                >
                  <WhatsAppIcon className="w-4 h-4 shrink-0" />
                  <span>Cotizar Asesoría</span>
                </a>
                <Link
                  to="/servicios"
                  className="inline-flex items-center justify-center gap-2 px-4 sm:px-5 py-2.5 sm:py-3 rounded-xl text-xs sm:text-sm font-bold text-white bg-[#FC6412] hover:bg-[#e05308] hover:-translate-y-0.5 active:translate-y-0 shadow-md hover:shadow-lg transition-all duration-200 shrink-0"
                >
                  <span>Conocer Servicios</span>
                  <ArrowRight className="w-4 h-4 shrink-0" />
                </Link>
              </div>
            </div>

            {/* Columna Derecha: Área libre diáfana que deja lucir el banner integrado en toda la altura del fondo */}
            <div className="hidden md:block md:col-span-6 lg:col-span-7 xl:col-span-7 min-h-[400px] pointer-events-none" aria-hidden="true" />

          </div>
        </div>
      </div>
    </section>
  );
};
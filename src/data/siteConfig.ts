export interface SiteConfig {
  companyName: string;
  businessEntity: string;
  tradeName: string;
  tagline: string;
  representative: string;
  phone: {
    display: string;
    international: string;
    whatsappNumber: string; // digits only with country code 593...
  };
  email: {
    general: string;
    support: string;
  };
  systemUrl: string;
  location: {
    address: string;
    city: string;
    country: string;
    addressNote: string;
    mapsUrl: string;
    mapsEmbedUrl: string;
  };
  schedule: {
    weekdays: string;
    saturdays: string;
  };
  navLinks: {
    id: string;
    label: string;
    path: string;
    description: string;
  }[];
  socials: {
    name: string;
    url: string;
    isConfirmed: boolean;
  }[];
}

export const siteConfig: SiteConfig = {
  companyName: "MH Contabilidad",
  businessEntity: "STP Industrial",
  tradeName: "MH Contabilidad – Servicios Contables y Tributarios",
  tagline: "Tu respaldo contable. Tu impulso estratégico.",
  representative: "Ing. Mónica Herrera",
  phone: {
    display: "+593 96 839 2931",
    international: "+593968392931",
    whatsappNumber: "593968392931",
  },
  email: {
    general: "asesoria@mhcontabilidad.com",
    support: "asesoria@mhcontabilidad.com",
  },
  systemUrl: "https://tu-contabilidad.com/sistema",
  location: {
    address: "Chordeleg E8-236 y Sarayacu",
    city: "Quito",
    country: "Ecuador",
    addressNote: "Dirección Matriz · Atención presencial y telemática a nivel nacional",
    mapsUrl: "https://maps.app.goo.gl/57SDYVdxSKbv2Kyw5?g_st=aw",
    mapsEmbedUrl: "https://maps.google.com/maps?q=-0.2817984,-78.5191158&hl=es&z=17&output=embed",
  },
  schedule: {
    weekdays: "Lunes a Viernes: 08:30 – 18:00",
    saturdays: "Sábados: 09:00 – 13:00 (Citas programadas)",
  },
  navLinks: [
    {
      id: "inicio",
      label: "Inicio",
      path: "/",
      description: "Portada corporativa y propuesta de valor",
    },
    {
      id: "nosotros",
      label: "Nosotros",
      path: "/nosotros",
      description: "Misión, visión, valores comerciales y quiénes somos",
    },
    {
      id: "servicios",
      label: "Servicios",
      path: "/servicios",
      description: "Servicios contables, tributarios, consultoría, nómina y facturación",
    },
    {
      id: "portal-clientes",
      label: "Clientes",
      path: "/portal-clientes",
      description: "Acceso al sistema en línea y consultas para clientes",
    },
    {
      id: "contacto",
      label: "Contacto",
      path: "/contacto",
      description: "Canal directo de WhatsApp y atención personalizada",
    },
  ],
  socials: [
    {
      name: "WhatsApp",
      url: "https://wa.me/593968392931",
      isConfirmed: true,
    },
    {
      name: "Facebook",
      url: "https://www.facebook.com/profile.php?id=100063487373857",
      isConfirmed: true,
    },
    {
      name: "Instagram",
      url: "https://www.instagram.com/mhcontabilidad/",
      isConfirmed: true,
    },
    {
      name: "TikTok",
      url: "https://www.tiktok.com/@mh.contabilidad",
      isConfirmed: true,
    },
  ],
};
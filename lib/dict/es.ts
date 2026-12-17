/**
 * Todo el copy del sitio en espanol.
 *
 * El contenido de producto, las cifras de ahorro, el paquete, las medidas, la
 * garantia y las zonas de cobertura vienen de hydroloop.com.mx. Lo que sea
 * suposicion nuestra va marcado con TODO.
 */
export const es = {
  meta: {
    home: {
      title: "Hydroloop® | Agua caliente al instante, sin desperdiciar agua fría",
      description:
        "Hydroloop® es el hidro-retorno mexicano que regresa al calentador el agua fría que hoy tiras esperando la caliente. Ahorra hasta 50% del agua de tu regadera, 7,300 litros y 18 horas al año por persona. Desde $3,799 con envío a todo México.",
    },
    products: {
      title: "Comprar Hydroloop®: precios de los modelos Manual y WiFi",
      description:
        "Precio de Hydroloop®: Manual $3,799 y WiFi $3,999 MXN con IVA incluido. Bomba recirculadora de hidro-retorno hecha en México, envío a todo el país, pago con tarjeta, MSI, OXXO y SPEI, garantía de hasta 2 años.",
    },
    about: {
      title: "Nosotros",
      description:
        "Somos un equipo mexicano con un propósito: dejar nuestra gota de agua en el mundo. Tecnología para ahorrar agua sin renunciar al confort.",
    },
    contact: {
      title: "Contacto y distribuidores",
      description:
        "Escríbenos o encuentra tu distribuidor Hydroloop más cercano. Puntos de venta en Guanajuato, Coahuila, San Luis Potosí, Estado de México y Baja California Sur.",
    },
    blog: {
      title: "Blog del agua",
      description:
        "Cómo funciona un hidro-retorno, cuánta agua se tira esperando la caliente, instalación, compatibilidad con calentadores y ahorro real en el recibo.",
    },
    thankYou: {
      title: "Gracias",
      description: "Recibimos tu mensaje. Te contactamos en menos de 24 horas hábiles.",
    },
  },

  nav: {
    home: "Inicio",
    products: "Comprar",
    how: "Cómo funciona",
    about: "Nosotros",
    blog: "Blog",
    contact: "Contacto",
    cta: "Comprar ahora",
    menu: "Menú",
    close: "Cerrar",
    theme: "Cambiar tema",
    language: "Idioma",
    skip: "Ir al contenido",
  },

  hero: {
    eyebrow: "Creación mexicana",
    title: "Ya no esperes el agua caliente.",
    titleAccent: "Hidro-retorno para tu regadera.",
    body: "Aprietas un botón y el agua fría que hoy se va al drenaje regresa al calentador. Sin largas esperas y sin obra.",
    ctaPrimary: "Comprar desde",
    ctaSecondary: "Pregunta por WhatsApp",
    msi: "o 3 y 6 meses sin intereses con tarjetas participantes",
    howLink: "¿Cómo funciona?",
    waText: "Hola, quiero saber más de Hydroloop para mi regadera",
    imageAlt: "Lavabo con el Hydroloop instalado debajo y el botón de inicio en la pared",
    labelButton: "Botón de inicio",
    labelDevice: "Hydroloop® va debajo del lavabo",
    note: "Envío a todo México · Garantía de hasta 2 años · Pago con tarjeta, 3 y 6 MSI, OXXO y SPEI",
    scroll: "Baja para ver el ahorro",
    chips: [
      "Ahorra hasta 50% del agua de tu regadera",
      "Se instala debajo del lavabo, sin obra",
      "Compatible con cualquier calentador",
    ],
    proof: "{rating} de 5 · {n} opiniones",
  },

  ticker: [
    "Ahorra hasta 50% del agua de tu regadera",
    "7,300 litros al año por persona",
    "18 horas al año que no vuelves a esperar",
    "Consume menos energía que un foco LED",
    "Compatible con cualquier calentador",
    "Vida útil de 20 años",
    "Creación mexicana",
  ],

  stats: [
    { value: "50%", label: "menos agua consumida en tu regadera" },
    { value: "7,300 L", label: "de agua al año por habitante de la casa" },
    { value: "18 h", label: "al año que dejas de esperar la caliente" },
    { value: "20 años", label: "de vida útil sin mantenimientos" },
  ],

  problem: {
    eyebrow: "El problema",
    title: "Nadie tira el agua a propósito, se tira esperando",
    body: "En una instalación normal, el agua caliente vive en el calentador y la tubería está llena de agua fría. Al abrir la llave, esa agua fría se va entera al drenaje antes de que llegue la caliente. Pasa en cada ducha, cada día, en cada baño de la casa.",
    items: [
      {
        title: "Se va limpia al drenaje",
        body: "No es agua sucia ni usada. Es agua potable que ya pagaste y que nunca alcanzó a servir para nada.",
      },
      {
        title: "Y te cobra dos veces",
        body: "La pagas en el recibo del agua y la vuelves a pagar en el tiempo que pasas parado esperando.",
      },
      {
        title: "En temporada seca duele más",
        body: "Donde el agua llega por tandeo o por pipa, cada litro que se va al drenaje es un litro que te falta después.",
      },
    ],
  },

  how: {
    eyebrow: "Cómo funciona",
    title: "Hydroloop® es un hidro-retorno",
    body: "Oprimes el botón, o lo activas desde tu celular. Una bomba interna de 12 V empuja el agua fría atrapada en el tubo de agua caliente de regreso al calentador, usando el tubo de agua fría. Cuando el agua caliente llega al termostato del equipo, la bomba se apaga sola. Abres la llave y sale caliente.",
    note: "Hydroloop® no ahorra gas: el consumo de gas es el mismo. Ahorra agua, tiempo y dinero.",
    diagramAlt: "Diagrama animado del funcionamiento de un hidro-retorno Hydroloop",
    autoplay: "El recorrido avanza solo. Toca cualquier paso para verlo.",
    labels: {
      feed: "Tubo de alimentación",
      coldLine: "Tubería de agua fría",
      hotLine: "Tubería de agua caliente",
      heater: "Calentador",
      button: "Botón de inicio",
      device: "Hydroloop®",
      noWaste: "Sin desperdiciar",
    },
    steps: [
      "Activa el botón de inicio.",
      "El agua empieza a correr.",
      "Si el agua está fría, regresa al calentador por la línea de agua fría.",
      "Cuando el agua ya está caliente, el dispositivo se apaga y permite el paso.",
      "Abres la llave y obtienes agua caliente en el momento justo, sin desperdiciar.",
    ],
  },

  video: {
    how: {
      title: "Míralo funcionar en 90 segundos",
      body: "El video oficial de Hydroloop: qué pasa dentro de la tubería y por qué no se tira ni una gota.",
      cta: "Reproducir video",
    },
    install: {
      title: "Instálalo en 10 minutos",
      body: "Tutorial oficial paso a paso. Si tu plomero tiene una tarde, tiene de sobra.",
      cta: "Ver tutorial",
    },
    consent: "El video se carga desde YouTube al reproducirlo.",
  },

  buyBar: {
    from: "Desde",
  },

  models: {
    eyebrow: "Modelos",
    title: "¿Cuál Hydroloop te toca?",
    body: "Los tres dan la misma experiencia principal. La diferencia está en cómo lo activas y en cuánta tecnología quieres en tu baño.",
    compare: "Comparar modelos",
    soonBadge: "Próximamente",
    from: "Desde",
  },

  savings: {
    eyebrow: "Calculadora",
    title: "Cuánta agua estás tirando en tu casa",
    body: "Mueve los valores a tu realidad. Los números que traemos por default son los que Hydroloop publica: 7,300 litros y 18 horas al año por persona.",
    fields: {
      people: "Personas en casa",
      uses: "Usos de agua caliente al día por persona",
      liters: "Litros que se van esperando, por uso",
      seconds: "Segundos que esperas, por uso",
      price: "Precio del agua por metro cúbico",
    },
    presets: [
      { label: "Depa (2)", people: 2, uses: 2 },
      { label: "Casa (4)", people: 4, uses: 2 },
      { label: "Casa grande (6)", people: 6, uses: 3 },
    ],
    results: {
      liters: "Litros al año que se van al drenaje",
      hours: "Horas al año esperando",
      money: "Pesos al año en agua desperdiciada",
      payback: "Meses para recuperar el equipo",
      paybackNote: "Contra el precio del Hydroloop® Manual, con estos valores.",
      paybackLong: "más de 2 años",
      showers: "Equivale a",
      showersUnit: "duchas completas de 8 minutos",
      tanks: "o {n} tinacos de 1,100 litros",
    },
    disclaimer:
      "Es una estimación, no una promesa. El ahorro real depende de la distancia al calentador, del diámetro de la tubería y de tu tarifa de agua. El precio del agua por metro cúbico cambia en cada ciudad, cámbialo por el de tu recibo.",
    cta: "Comprar Hydroloop",
    perYear: "al año",
  },

  trust: {
    eyebrow: "Por qué confiar",
    title: "Lo que viene con tu equipo",
    badges: [
      { title: "Hecho en México", body: "Creación mexicana, ingeniería propia y soporte técnico en español." },
      { title: "Garantía de 1 año", body: "Por defectos de fabricación en el equipo y el módulo de control. Hasta 2 años si lo instala nuestro personal certificado." },
      { title: "Compra protegida", body: "Pago procesado por Stripe y Mercado Pago. Hydroloop nunca ve ni guarda los datos de tu tarjeta." },
      { title: "Soporte técnico remoto", body: "Te acompañamos en la instalación y resolvemos dudas a distancia si tu plomero necesita ayuda." },
      { title: "Envío a todo México", body: "Envío gratis a todo México, sin costo extra al pagar." },
      { title: "Instalación certificada", body: "En zona norte y centro tenemos personal propio que lo instala y extiende la garantía." },
    ],
    paymentsTitle: "Formas de pago aceptadas",
    paymentsNote: "Tarjeta de crédito y débito, Apple Pay, Google Pay, meses sin intereses, OXXO, SPEI y transferencia. En puntos de venta autorizados también en efectivo.",
  },

  reviews: {
    eyebrow: "Opiniones",
    title: "Lo que dicen quienes ya lo tienen",
    of5: "de 5",
    basedOn: "{n} opiniones",
    recommend: "{percent}% lo recomienda",
    verified: "Compra verificada",
    installedBy: "Instalación certificada",
    filterAll: "Todas",
    filterStars: "{n} estrellas",
    sortRecent: "Más recientes",
    sortHelpful: "Más útiles",
    sortHigh: "Mejor calificadas",
    sortLow: "Peor calificadas",
    empty: "Todavía no hay opiniones con ese filtro.",
    helpful: "¿Te sirvió?",
    helpfulCount: "{n} personas dicen que sí",
    showMore: "Ver más opiniones",
    showLess: "Ver menos",
    write: "Escribir una opinión",
    distribution: "Distribución",
  },

  products: {
    eyebrow: "Tienda",
    title: "Compra tu Hydroloop",
    body: "Precios en pesos mexicanos con IVA incluido. Envío a todo México y garantía de fábrica.",
    cta: "Ver detalle",
    all: "Ver todo",
    price: "Desde",
    soldOut: "Agotado",
    available: "Disponible",
    comingSoon: "Próximamente",
    accessory: "Accesorio",
    quote: "Pedir informes",
    addToCart: "Agregar al carrito",
    buyNow: "Comprar ahora",
    specsTitle: "Ficha técnica",
    includesTitle: "Tu paquete incluye",
    idealTitle: "Ideal para",
    notifyTitle: "Avísame cuando salga",
    galleryPrev: "Anterior",
    galleryNext: "Siguiente",
    galleryThumb: "Ver imagen {n}",
    readReviews: "Leer las {n} opiniones",
    madeInMx: "Hecho en México",
    backToProducts: "Volver a la tienda",
    sku: "SKU",
    ivaIncluded: "IVA incluido",
    items: {
      "hydroloop-manual": {
        name: "Hydroloop® Manual",
        metaDescription:
          "Hydroloop® Manual: $3,799 MXN con IVA. Bomba recirculadora de hidro-retorno con botón que regresa el agua fría al calentador y ahorra hasta 50% del agua de tu regadera. Envío a todo México y garantía de hasta 2 años.",
        seo: {
          title: "La bomba recirculadora que ahorra agua sin obra",
          paragraphs: [
            "Hydroloop® Manual es un hidro-retorno: una bomba recirculadora de agua caliente que trabaja al revés de lo que estás pensando. En lugar de dejar correr la llave, oprimes un botón junto al apagador y la bomba interna de 12 V empuja el agua fría atrapada en la tubería de regreso al calentador por la línea de agua fría. Cuando el termostato de 40 grados detecta agua caliente, el equipo se apaga solo. Abres la regadera y sale caliente desde el primer segundo.",
            "La diferencia contra los recirculadores importados está en la instalación y el precio: Hydroloop® se monta bajo el lavabo o en el mueble del baño sin obra, sin línea de retorno dedicada y sin cambiar tu calentador, sea de depósito, de paso o solar. Con eso dejas de tirar hasta 7,300 litros de agua al año por persona y recortas hasta la mitad del consumo de tu regadera.",
            "Es la opción para quien quiere ahorrar agua en la regadera sin configurar nada: cero apps, cero programación, un botón. Hecho en México, con garantía de un año que sube a dos con instalación certificada, refacciones locales y soporte técnico remoto en español.",
          ],
        },
        tagline: "Activación simple y control directo",
        body: "¿Dejas correr la regadera hasta que sale caliente? Esa agua limpia se va al drenaje. Hydroloop® Manual la regresa al calentador: oprimes un botón en la pared, el equipo se apaga solo al llegar la temperatura y abres la llave con el agua ya caliente. Se instala sin obra. Viene sin tapa y con botón sencillo, para que le pongas la que combine con los apagadores de tu casa.",
        ideal: "Quien quiere ahorrar agua sin configurar nada.",
        specs: [
          { label: "Activación", value: "Botón en pared" },
          { label: "Bomba", value: "12 V, interna" },
          { label: "Termostato", value: "40 grados, corte automático" },
          { label: "Temporizador de seguridad", value: "15 minutos" },
          { label: "Peso", value: "1.4 kg" },
          { label: "Medidas del equipo", value: "11 x 7.5 x 13 cm" },
          { label: "Medidas del empaque", value: "34 x 23 x 20 cm" },
          { label: "Garantía", value: "1 año, 2 con instalación certificada" },
        ],
        includes: [
          "Equipo Hydroloop® de hidro-retorno®",
          "2 mangueras flexibles",
          "Transformador",
          "Cable de señal",
          "Módulo de control con botón",
          "Módulo de termostato de 40 grados",
          "Laminador de flujo",
          "Guía rápida y manual",
        ],
      },
      "hydroloop-wifi": {
        name: "Hydroloop® WiFi",
        metaDescription:
          "Hydroloop® WiFi: $3,999 MXN con IVA. Recirculador de agua caliente con app, Alexa, Google Assistant y SmartThings. Programa el agua caliente por día y hora y no tires ni un litro esperando.",
        seo: {
          title: "Agua caliente programada desde tu celular",
          paragraphs: [
            "Hydroloop® WiFi es el hidro-retorno inteligente de la familia: la misma bomba recirculadora de 12 V y el mismo termostato de corte automático del modelo Manual, más control total desde tu celular. Programa el encendido por día y hora para que el agua caliente esté lista antes de que suene el despertador, o actívalo a distancia cuando vas llegando a casa.",
            "Se integra a la casa inteligente sin dramas: funciona con Alexa, Google Assistant y SmartThings, así que el agua caliente puede entrar a tu rutina de buenos días junto con la cafetera y las luces. Solo necesita señal de WiFi en el punto donde se instala el equipo.",
            "Para hoteles, Airbnb y rentas vacacionales es la solución directa a la queja más repetida de los huéspedes: la espera del agua caliente. Se programa según las reservas, ahorra hasta 50% del agua de la regadera y se instala en una tarde sin obra. Hecho en México con garantía de hasta 2 años.",
          ],
        },
        tagline: "Comodidad inteligente a tu medida",
        body: "Deja de esperar el agua caliente y de tirar la fría todas las mañanas. Hydroloop® WiFi regresa esa agua al calentador y la tiene lista a la hora que tú programes, o la activas desde el celular antes de llegar a casa. Hace todo lo del modelo Manual y funciona con Alexa, Google Assistant y SmartThings. Necesita señal de WiFi en el punto donde se instala.",
        ideal: "Quien quiere que el agua caliente ya esté lista cuando llega al baño.",
        specs: [
          { label: "Activación", value: "Botón, app o voz" },
          { label: "Programación", value: "Por día y hora" },
          { label: "Asistentes", value: "Alexa, Google Assistant, SmartThings" },
          { label: "Requisito", value: "Señal WiFi en el punto de instalación" },
          { label: "Bomba", value: "12 V, interna" },
          { label: "Termostato", value: "40 grados, corte automático" },
          { label: "Peso", value: "1.4 kg" },
          { label: "Medidas del equipo", value: "11 x 7.5 x 13 cm" },
          { label: "Garantía", value: "1 año, 2 con instalación certificada" },
        ],
        includes: [
          "Equipo Hydroloop® de hidro-retorno®",
          "2 mangueras flexibles",
          "Transformador",
          "Cable de señal",
          "Módulo de control con botón",
          "Módulo de termostato de 40 grados",
          "Laminador de flujo",
          "Guía rápida y manual WiFi",
        ],
      },
      "kit-caja-de-instalacion": {
        name: "Kit caja de instalación",
        metaDescription:
          "Kit caja de instalación para Hydroloop®: $139.20 MXN con IVA. Chalupa de sobreponer y tapa ciega a la medida exacta del módulo de control, para baños con la caja eléctrica llena.",
        seo: {
          title: "El accesorio para cajas eléctricas llenas",
          paragraphs: [
            "En casas con años de historia, la caja eléctrica del baño suele venir llena y el módulo de control del Hydroloop® ya no cabe adentro. Este kit lo resuelve en cinco minutos: una chalupa de sobreponer de plástico blanco con las medidas exactas del módulo y una tapa ciega con la perforación justa para el botón.",
            "La recomendación de los instaladores es simple: si tu casa tiene más de diez años, agrégalo al pedido junto con tu equipo y evita una segunda espera de paquetería. Compatible con Hydroloop® Manual y WiFi.",
          ],
        },
        tagline: "Para cuando no hay espacio en la caja eléctrica",
        body: "Solo lo necesitas si las instalaciones eléctricas de tu baño no tienen espacio para alojar el módulo de control adentro. Trae la chalupa de sobreponer con las medidas exactas y la tapa ciega perforada para el botón.",
        ideal: "Baños donde la caja eléctrica ya viene llena.",
        specs: [
          { label: "Compatible con", value: "Hydroloop Manual y WiFi" },
          { label: "Color", value: "Blanco" },
          { label: "Contenido", value: "Chalupa de sobreponer y tapa ciega" },
        ],
        includes: [
          "Chalupa de sobreponer de plástico blanco, a la medida del módulo de control",
          "Tapa ciega blanca con perforación para el botón",
        ],
      },
      "hydroloop-bateria": {
        name: "Hydroloop® Batería",
        metaDescription:
          "Hydroloop® Batería, próximamente: hidro-retorno con batería recargable y botón, para ahorrar agua caliente en baños sin toma de corriente. Escríbenos y te avisamos cuando salga.",
        seo: {
          title: "Hidro-retorno sin conexión eléctrica",
          paragraphs: [
            "La versión Batería está pensada para el baño donde no hay una toma de corriente cerca: la bomba recirculadora funciona con batería recargable y se activa con un botón, así que se instala prácticamente en cualquier punto sin trabajo eléctrico.",
            "Está en desarrollo y saldrá próximamente. Si quieres que te avisemos cuando esté a la venta, escríbenos por WhatsApp o desde la página de contacto.",
          ],
        },
        tagline: "Próximamente, mayor libertad de instalación",
        body: "Una versión pensada para espacios donde no hay conexión directa a la corriente. Batería recargable y encendido manual con botón, para instalarlo prácticamente en cualquier baño sin trabajo eléctrico.",
        ideal: "Baños sin toma de corriente cerca.",
        specs: [
          { label: "Activación", value: "Botón" },
          { label: "Energía", value: "Batería recargable" },
          { label: "Disponibilidad", value: "Próximamente" },
        ],
        includes: ["Por confirmar cuando salga a la venta"],
      },
    },
  },

  pdp: {
    msi: "o 3 y 6 meses sin intereses: desde {monthly} al mes con tarjetas participantes",
    delivery: "Recíbelo entre el {from} y el {to}",
    deliveryNote: "pidiendo hoy, con envío estándar",
    risk: "Devolución de 7 días y garantía de hasta 2 años. Compra sin riesgo.",
    riskLink: "Ver términos",
    waBuy: "¿Dudas? Cómpralo por WhatsApp",
    waMessage: "Hola, quiero comprar el {product}",
    bundleAdd: "Agrégale el Kit caja de instalación",
    bundleHint: "Solo si tu caja eléctrica ya está llena",
    promoPrice: "Con el código {code} hoy: {price}",
    topReview: "Opinión destacada",
  },

  quiz: {
    eyebrow: "Test de 30 segundos",
    title: "¿No sabes cuál te toca?",
    body: "Tres preguntas y te decimos exactamente qué agregar al carrito.",
    steps: [
      {
        q: "¿Dónde lo vas a usar?",
        a: ["En mi casa o depa", "En un negocio o renta vacacional"],
      },
      {
        q: "¿Cómo prefieres encenderlo?",
        a: ["Un botón y ya", "Desde el celular, con horarios"],
      },
      {
        q: "¿La caja eléctrica de tu baño tiene espacio?",
        a: ["Sí, hay espacio", "Está llena o no sé"],
      },
    ],
    back: "Atrás",
    resultTitle: "Tu Hydroloop® es:",
    withKit: "más el Kit caja de instalación",
    reason: {
      wifi: "Por los horarios y el control a distancia, el WiFi es el tuyo.",
      manual: "Sin apps ni configuración: el Manual hace exactamente lo que necesitas.",
      kit: "Como tu caja eléctrica está llena (o no estás seguro), el kit evita una segunda compra.",
    },
    add: "Agregar al carrito",
    see: "Ver detalle",
    restart: "Volver a empezar",
  },

  puraAgua: {
    name: "PURA AGUA",
    eyebrow: "Newsletter",
    title: "PURA AGUA",
    tagline: "Noticias, tarifas y trucos de ahorro de agua. Nada más.",
    body: "Una vez al mes: lo nuevo del blog, cambios de tarifas, sequía y las medidas que sí ahorran. Sin spam y con baja en un clic.",
    emailPlaceholder: "tu@correo.com",
    namePlaceholder: "Tu nombre (opcional)",
    submit: "Suscribirme gratis",
    sending: "Enviando",
    success: "Listo. Bienvenido a PURA AGUA: nos leemos en la próxima edición.",
    error: "No se pudo completar la suscripción. Inténtalo otra vez o escríbenos por WhatsApp.",
    privacy: "Solo agua. Cero spam. Tus datos nunca se comparten.",
  },

  socialProof: {
    viewing: "{n} personas están viendo esto ahora",
    sold: "{n} vendidos en los últimos 30 días",
    stockBar: "Quedan {n} disponibles",
    toast: "{name} de {city} agregó {product} al carrito",
    toastAgo: "hace {n} min",
    close: "Cerrar",
  },

  variants: {
    title: "Elige tu modelo",
  },

  bundles: {
    eyebrow: "Paquetes populares",
    title: "Los que se van juntos al carrito",
    body: "Un clic y el paquete completo queda en tu carrito.",
    includes: "Incluye",
    add: "Agregar paquete",
  },

  announcement: {
    freeAll: "Envío gratis a todo México",
    shipping: "Envío gratis en pedidos desde {amount}",
    promo: "Hasta el 31 de octubre: envío gratis en todos los modelos + 3 meses sin intereses",
    mx: "Hecho en México · Garantía de hasta 2 años",
    msi: "Paga a 3 o 6 meses sin intereses con tarjetas participantes",
  },

  blackFriday: {
    title: "Black Friday + Cyber Monday",
    lastDay: "Cyber Monday: último día",
    headline: "En toda la tienda, con envío a todo México",
    codeLabel: "Con el código",
    endsIn: "Termina en",
    apply: "Aplicar {code} ({percent}% menos)",
    applyAndShop: "Aplicar {code} y comprar",
    price: "{price} con {code}",
    bubble: "{percent}% de descuento en toda la tienda con el código {code}.",
    bar: "{percent}% OFF con {code}",
    open: "Ver la promo de Black Friday",
    close: "Cerrar",
    note: "No se acumula con otros cupones. Hasta agotar existencias.",
  },

  navidad: {
    title: "Navidad Hydroloop",
    lastDay: "Navidad: último día",
    offWord: "OFF",
    headline: "en la segunda unidad",
    kit: "Kit de instalación de regalo con cada equipo",
    msi: "3 y 6 meses sin intereses",
    msiShort: "3 y 6 MSI",
    msiFrom: "desde {monthly} al mes",
    shipping: "Envío gratis a todo México",
    endsIn: "Termina en",
    cta: "Ver equipos",
    note: "El descuento va en la unidad más barata de cada par. No se acumula con cupones. Válido hasta el {date}; pide a tiempo para recibir antes de Navidad.",
    price: "2ª unidad a {price}",
    bubble: "Lleva 2 equipos y el segundo tiene {percent}% menos. Kit de instalación de regalo con cada uno y 3 o 6 meses sin intereses.",
    bubbleTag: "Navidad",
    bar: "{percent}% en la 2ª unidad + kit de regalo · 3 y 6 MSI",
    barShort: "2ª unidad -{percent}% · 3 y 6 MSI",
    open: "Ver la promo de Navidad",
    close: "Cerrar",
  },

  buenFin: {
    title: "Buen Fin Hydroloop",
    dates: "Del 13 al 17 de noviembre",
    kitTitle: "Kit de instalación gratis",
    kit: "Kit de instalación GRATIS con tu equipo",
    discountTitle: "10% con 2 equipos",
    discount: "10% de descuento al llevar 2 o más equipos",
    shippingTitle: "Envío gratis + MSI",
    shipping: "Envío gratis a todo México",
    msi: "Hasta 6 meses sin intereses con tarjetas participantes",
    cta: "Ver productos",
    endsIn: "Termina en",
    open: "Ver las promos del Buen Fin",
    close: "Cerrar",
    note: "Hasta agotar existencias.",
  },

  recentlyViewed: {
    title: "Vistos recientemente",
  },

  compare: {
    eyebrow: "Comparativa",
    title: "¿Manual o WiFi?",
    body: "Los dos ahorran la misma agua. La diferencia es cómo lo enciendes.",
    feature: "Característica",
    rows: [
      { label: "Activación", manual: "Botón en la pared", wifi: "Botón, app o voz" },
      { label: "Programación por horario", manual: "No", wifi: "Sí, por día y hora" },
      { label: "Alexa, Google y SmartThings", manual: "No", wifi: "Sí" },
      { label: "Necesita señal WiFi", manual: "No", wifi: "Sí, en el punto de instalación" },
      { label: "Ahorro de agua", manual: "Hasta 50% en regadera", wifi: "Hasta 50% en regadera" },
      { label: "Garantía", manual: "1 año, 2 certificada", wifi: "1 año, 2 certificada" },
    ],
    cta: "Ver el otro modelo",
  },

  faq: {
    eyebrow: "Preguntas frecuentes",
    title: "Lo que todos preguntan antes de comprar",
    items: [
      {
        q: "¿Necesito un equipo por cada baño?",
        a: "Depende de tu instalación. Si los servicios están en línea, puede bastar un equipo en el último punto, siempre que los ramales secundarios sean cortos. Si la instalación es en rama, donde cada servicio recibe agua por su propio ramal, cada punto que quiera agua caliente instantánea necesita su equipo. Un plomero puede determinarlo, o nuestro soporte técnico te asesora a distancia.",
      },
      {
        q: "¿Con qué calentadores es compatible?",
        a: "Con cualquiera. En calentadores instantáneos de alto flujo puede que necesites apoyo de una bomba presurizadora de 1/6 de caballo para garantizar el encendido. No aplica en todos los casos: lo recomendable es instalar primero y evaluar.",
      },
      {
        q: "¿Ahorra gas?",
        a: "No. El consumo de gas es el mismo. Lo que ahorra es agua, tiempo y dinero.",
      },
      {
        q: "¿Manual o WiFi?",
        a: "El Manual es para quien quiere simplicidad: un clic y el sistema se apaga solo al llegar la temperatura. El WiFi es para quien quiere programar encendidos por día y hora y operarlo desde el celular, incluso a distancia. Para el WiFi necesitas buena señal de internet donde se instala el equipo.",
      },
      {
        q: "¿Existen equipos similares?",
        a: "Similares sí, iguales no. El propósito es el mismo pero lo resuelven de otra manera, casi siempre más caro por ser importado y más complejo de instalar.",
      },
      {
        q: "¿Hacen envíos a cualquier lugar?",
        a: "Sí. Enviamos a todo México y el envío no tiene costo para ti.",
      },
      {
        q: "¿Cuáles son las formas de pago?",
        a: "Tarjeta de crédito o débito, Apple Pay, Google Pay, meses sin intereses, OXXO, SPEI y transferencia bancaria. En puntos de venta autorizados también en efectivo.",
      },
      {
        q: "¿Qué cubre la garantía?",
        a: "Un año por defectos de fabricación en el equipo de recirculación y el módulo de control, con comprobante de compra. Sube a dos años cuando lo instala nuestro personal técnico certificado, y en ese caso también cubre la instalación. No cubre instalación incorrecta, fallas eléctricas o hidráulicas del inmueble, variaciones bruscas de presión, golpes, intervención no autorizada ni accesorios que no fabricamos.",
      },
    ],
    more: "Ver todas las preguntas",
  },

  coverage: {
    eyebrow: "Instalación",
    title: "Dónde instalamos con personal propio",
    body: "En estas zonas nuestro equipo certificado hace la instalación y tu garantía sube a dos años. Si no ves tu ciudad, escríbenos: revisamos tu ubicación y buscamos cómo atenderte.",
    zones: { norte: "Zona norte", centro: "Zona centro" },
    cta: "Preguntar por mi zona",
  },

  distributors: {
    eyebrow: "Distribuidores",
    title: "Puntos de venta",
    body: "Hydroloop® se vende también en ferreterías y casas de materiales en las principales ciudades del país, y en un punto de venta en la Ciudad de Guatemala. Si prefieres verlo en persona o pagar en efectivo, este es el mapa.",
    call: "Llamar",
    website: "Sitio web",
  },

  cart: {
    open: "Abrir carrito",
    title: "Tu carrito",
    close: "Cerrar",
    empty: "Todavía no hay nada aquí.",
    emptyCta: "Ver productos",
    qty: "Cantidad",
    remove: "Quitar",
    subtotal: "Subtotal",
    discount: "Descuento",
    shipping: "Envío",
    shippingFree: "Gratis",
    giftKit: "Kit de instalación de regalo ×{n}",
    taxIncluded: "IVA incluido",
    total: "Total",
    checkout: "Ir a pagar",
    keepShopping: "Seguir viendo",
    couponPlaceholder: "Código de descuento",
    couponApply: "Aplicar",
    couponRemove: "Quitar código",
    couponInvalid: "Ese código no existe o ya venció.",
    couponApplied: "Código {code} aplicado, {percent}% menos.",
    secondUnitApplied: "Promo Navidad: {percent}% menos en la segunda unidad.",
    maxStock: "Es todo el inventario disponible.",
    freeShippingMissing: "Te faltan {amount} para el envío gratis.",
    freeShippingGot: "Ya tienes envío gratis.",
    reservedFor: "Te guardamos el carrito {time}",
    applyPromo: "Aplicar {code}: {percent}% de descuento",
    addonTitle: "Complétalo con",
    addonAdd: "Agregar",
    addonHint: "Solo si tu caja eléctrica ya está llena.",
    reservationExpired: "Se venció la reserva. El carrito sigue aquí, pero el inventario ya no está apartado.",
    extend: "Apartar otros 15 minutos",
  },

  urgency: {
    offerEnds: "La promoción termina en",
    offerCode: "Usa el código {code} y te descontamos {percent}%",
    days: "d",
    hours: "h",
    minutes: "m",
    seconds: "s",
    lowStock: "Quedan {n} piezas",
    lastOne: "Queda la última pieza",
    outOfStock: "Agotado",
    notifyMe: "Avísame cuando llegue",
  },

  checkout: {
    title: "Pagar",
    back: "Volver al carrito",
    contactTitle: "Tus datos",
    shippingTitle: "Dirección de envío",
    paymentTitle: "Cómo quieres pagar",
    summaryTitle: "Resumen",
    fields: {
      name: "Nombre completo",
      email: "Correo",
      phone: "Teléfono",
      street: "Calle y número",
      interior: "Interior (opcional)",
      neighborhood: "Colonia",
      city: "Ciudad",
      state: "Estado",
      zip: "Código postal",
      notes: "Notas para la entrega (opcional)",
    },
    methods: {
      stripe: "Tarjeta, Apple Pay y Google Pay",
      stripeBody: "Débito, crédito, Apple Pay, Google Pay y los demás métodos que estén activos en Stripe, como OXXO, SPEI y meses sin intereses.",
      mercadopago: "Mercado Pago",
      mercadopagoBody: "Tarjetas con meses sin intereses, saldo de Mercado Pago y pago en efectivo.",
      manual: "Pedido con confirmación por correo",
      manualBody: "Generamos el pedido y te mandamos los datos de pago por correo. Sin cobro en línea.",
    },
    pay: "Pagar {amount}",
    processing: "Procesando",
    reminders: "Sí, guárdenme mi carrito y envíenme mi descuento por correo o WhatsApp si no termino mi compra. Puedo darme de baja cuando quiera.",
    error: "No se pudo iniciar el pago. Inténtalo otra vez o escríbenos.",
    emptyCart: "Tu carrito está vacío.",
    secure: "Conexión cifrada. Hydroloop nunca guarda los datos de tu tarjeta.",
    requiredNote: "Todos los campos son obligatorios salvo los marcados como opcionales.",
  },

  order: {
    successTitle: "Pago recibido, gracias",
    successBody: "Te mandamos la confirmación por correo con el detalle y los tiempos de entrega.",
    pendingTitle: "Tu pago está en proceso",
    pendingBody: "Cuando el banco o la tienda confirmen el pago te avisamos por correo. Si pagaste en efectivo puede tardar unas horas.",
    failureTitle: "El pago no se completó",
    failureBody: "No se hizo ningún cargo. Tu carrito sigue armado, puedes intentar con otro método.",
    reference: "Referencia",
    backToStore: "Volver a la tienda",
    retry: "Intentar otra vez",
  },

  blog: {
    eyebrow: "Blog",
    title: "Todo sobre el agua que se va sin usarse",
    body: "Cómo funciona un hidro-retorno, cuánta agua se tira de verdad, qué revisar antes de instalar y cómo se traduce todo eso en tu recibo.",
    readMore: "Leer",
    by: "Por",
    readingTime: "{n} min de lectura",
    published: "Publicado el",
    updated: "Actualizado el",
    related: "Sigue leyendo",
    backToBlog: "Volver al blog",
    empty: "Todavía no hay artículos publicados.",
    cta: "Comprar Hydroloop",
    ctaBody: "Deja de pagar el agua que se va al drenaje esperando la caliente.",
  },

  about: {
    eyebrow: "Nosotros",
    title: "Deja tu gota de agua en el mundo",
    lead: "Hydroloop es un equipo de profesionales multidisciplinarios que unió fuerzas por una causa que nos trasciende: proteger el agua y garantizar que siga disponible para las próximas generaciones.",
    body: [
      "Trabajamos con pasión, compromiso e innovación constante para desarrollar tecnología que ahorre miles de litros de agua en el hogar, sin renunciar al confort ni a la eficiencia.",
      "Cada proyecto nace con una visión sostenible, diseñada para transformar el consumo diario en una acción consciente y responsable.",
      "En Hydroloop no solo creamos tecnología: impulsamos un cambio real en la forma en que cuidamos uno de los recursos más valiosos del planeta.",
    ],
    missionTitle: "Nuestra misión",
    mission:
      "Desarrollar soluciones tecnológicas que permitan a las personas optimizar el uso del agua desde la comodidad de su casa, promoviendo un consumo más consciente, eficiente y responsable.",
    visionTitle: "Nuestra visión",
    vision:
      "Ser un referente en tecnología inteligente para el cuidado del agua, con presencia global y un impacto medible en cada hogar donde estamos.",
    valuesTitle: "En qué no cedemos",
    values: [
      { title: "Ingeniería propia", body: "Creación mexicana, con departamento de ingeniería que atiende cada adaptación." },
      { title: "Instalación acompañada", body: "Soporte técnico remoto y personal certificado en las zonas donde operamos." },
      { title: "Números honestos", body: "Publicamos el ahorro estimado y las condiciones en las que aplica, sin promesas infladas." },
    ],
  },

  contact: {
    eyebrow: "Contacto y distribuidores",
    title: "Hydroloop® está cerca de ti",
    body: "Si no sabes cuántos equipos necesitas o qué tipo de instalación tienes, escríbenos. Respondemos en menos de 24 horas hábiles.",
    doubtsTitle: "¿Aún tienes dudas?",
    doubtsBody: "No te preocupes, estamos aquí para ayudarte. Contáctanos por el canal que prefieras y con gusto te atendemos.",
    whatsappCta: "Escríbenos por WhatsApp",
    emailCta: "Escríbenos a",
    followUs: "Síguenos",
    form: {
      name: "Nombre",
      email: "Correo",
      phone: "Teléfono",
      type: "Tipo de proyecto",
      typeOptions: ["Casa", "Departamento", "Hotel o restaurante", "Obra nueva", "Distribuidor", "Otro"],
      message: "Cuéntanos del proyecto",
      submit: "Enviar",
      sending: "Enviando",
      error: "No se pudo enviar. Inténtalo otra vez o escríbenos directo al correo.",
      required: "Obligatorio",
    },
    directTitle: "Directo",
    hoursTitle: "Horario",
    hours: "Lunes a viernes, 9:00 a 18:00",
  },

  thankYou: {
    title: "Gracias, ya lo tenemos",
    body: "Te contactamos en menos de 24 horas hábiles. Mientras tanto, puedes ver los modelos.",
    cta: "Ver productos",
  },

  footer: {
    tagline: "Hidro-retorno mexicano. Agua caliente en el momento justo, sin desperdicio.",
    nav: "Navegación",
    contact: "Contacto",
    social: "Redes",
    legal: "Legal",
    terms: "Términos y reembolsos",
    privacy: "Aviso de privacidad",
    shippingPolicy: "Política de envíos",
    rights: "Todos los derechos reservados.",
    builtBy: "Sitio hecho por",
  },

  notFound: {
    title: "Esta página no existe",
    body: "El enlace cambió o nunca existió. Regresa al inicio y seguimos.",
    cta: "Ir al inicio",
  },
};

export type Dict = typeof es;

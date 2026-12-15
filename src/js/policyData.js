export const MIN_APPLICANTS = 1;
export const MAX_APPLICANTS = 50;

export const MAX_DOCUMENT_BYTES = 10 * 1024 * 1024;
export const DOCUMENT_TYPE_LABELS = {
  ci: 'C.I.',
  pasaporte: 'Pasaporte',
};

export const ANNUAL_PREMIUM_USD = 127;
export const GMA_LIMIT_USD = 5000;
export const DEATH_LIMIT_USD = 10000;
export const DISABILITY_LIMIT_USD = 10000;

export const OFFICIAL_COVERAGES = [
  {
    id: 'gma',
    label: 'Gastos Médicos por Accidentes (GMA)',
    valueDisplay: '$5.000,00',
    numericLimitUsd: GMA_LIMIT_USD,
    detail:
      'Consultas de emergencia, radiografías, cirugía, hospitalización, yeso, férulas y medicamentos derivados del accidente.',
  },
  {
    id: 'muerte',
    label: 'Muerte Accidental',
    valueDisplay: '$10.000,00',
    numericLimitUsd: DEATH_LIMIT_USD,
    detail:
      'Indemnización directa para los beneficiarios designados ante fallecimiento producto de un accidente cubierto.',
  },
  {
    id: 'invalidez',
    label: 'Invalidez Total y Permanente',
    valueDisplay: '$10.000,00',
    numericLimitUsd: DISABILITY_LIMIT_USD,
    detail:
      'Respaldo financiero completo ante incapacidad permanente ocasionada por accidente deportivo o cotidiano.',
  },
  {
    id: 'domicilio',
    label: 'Atención Domiciliaria + Ambulancia',
    valueDisplay: 'INCLUIDO',
    numericLimitUsd: null,
    detail:
      'Traslado de emergencia en ambulancia y evaluación médica en domicilio sin recargo adicional sobre la prima.',
  },
];

export const INJURY_SCENARIOS = [
  {
    id: 'fractura-tobillo',
    title: 'Fractura de tobillo',
    sportTag: 'Fútbol · Pádel · Tenis',
    recoveryDays: '45 días de recuperación',
    items: [
      { concept: 'Traslado en ambulancia y emergencia', costUsd: 420 },
      { concept: 'Estudios de imagen (RX + Tomografía)', costUsd: 380 },
      { concept: 'Reducción, inmovilización y cirugía menor', costUsd: 2150 },
      { concept: 'Consultas de control y rehabilitación', costUsd: 900 },
    ],
  },
  {
    id: 'rodilla-ligamento',
    title: 'Lesión de rodilla',
    sportTag: 'Running · Baloncesto · CrossFit',
    recoveryDays: '30 días de fisioterapia',
    items: [
      { concept: 'Evaluación traumatológica de urgencia', costUsd: 240 },
      { concept: 'Resonancia magnética articular', costUsd: 560 },
      { concept: 'Inmovilizador articulado y medicación', costUsd: 390 },
      { concept: 'Ciclo de 12 sesiones de fisioterapia', costUsd: 780 },
    ],
  },
  {
    id: 'caida-ciclismo',
    title: 'Caída en ciclismo',
    sportTag: 'Ciclismo · MTB · Triatlón',
    recoveryDays: '60 días de seguimiento',
    items: [
      { concept: 'Ambulancia y estabilización inicial', costUsd: 480 },
      { concept: 'Placa y tornillos osteosíntesis', costUsd: 2650 },
      { concept: 'Hospitalización breve y anestesia', costUsd: 1120 },
      { concept: 'Atención domiciliaria postoperatoria', costUsd: 350 },
    ],
  },
];

export const DISCIPLINES = [
  {
    id: 'futbol',
    label: 'Fútbol',
    headline: 'Protección en cancha y torneos del club',
    description:
      'Cubre traumatismos articulares, fracturas por contacto o caídas durante entrenamientos, caimaneras y torneos de liga.',
    exampleRisk: 'Fracturas de tobillo, esguinces y contusiones directas',
  },
  {
    id: 'tenis',
    label: 'Tenis',
    headline: 'Respaldo ágil en pista rápida o arcilla',
    description:
      'Atención médica inmediata ante torceduras, caídas en cancha o lesiones súbitas durante prácticas y partidos.',
    exampleRisk: 'Esguinces de tobillo, lesiones de hombro y rodilla',
  },
  {
    id: 'natacion',
    label: 'Natación',
    headline: 'Cobertura en piscina y entrenamientos acuáticos',
    description:
      'Protección frente a resbalones en bordillos, impactos en carriles y accidentes durante sesiones de nado o entrenamiento.',
    exampleRisk: 'Traumatismos por caída, golpes e imprevistos médicos',
  },
  {
    id: 'voleyball',
    label: 'Voleyball',
    headline: 'Seguridad en saltos, bloqueos y remates',
    description:
      'Cobertura integral para lesiones en dedos, muñecas, tobillos o rodillas al caer tras bloqueos o jugadas en la red.',
    exampleRisk: 'Luxaciones en dedos, esguinces de tobillo y rodilla',
  },
  {
    id: 'basket',
    label: 'Basket',
    headline: 'Protección en juego de contacto y tabloncillo',
    description:
      'Respaldo médico completo ante caídas, choques en la pintura o aterrizajes forzados durante partidos y prácticas.',
    exampleRisk: 'Fracturas de muñeca, esguinces y traumatismos faciales',
  },
  {
    id: 'padel',
    label: 'Pádel',
    headline: 'Cobertura en pista cerrada y cristal',
    description:
      'Acompañamiento médico inmediato frente a giros bruscos, impactos contra el cristal o caídas en partidos dobles.',
    exampleRisk: 'Lesiones de rodilla, tobillo y traumatismos por impacto',
  },
  {
    id: 'pickleball',
    label: 'Pickleball',
    headline: 'Respaldo en cada punto y torneo social',
    description:
      'Protección oportuna ante caídas hacia atrás, torceduras y lesiones agudas en cancha durante prácticas o torneos.',
    exampleRisk: 'Caídas de muñeca, esguinces y distensiones agudas',
  },
  {
    id: 'beach-tenis',
    label: 'Beach Tenis',
    headline: 'Protección en arena para juego recreativo o competitivo',
    description:
      'Cobertura médica y traslado en ambulancia si ocurre una lesión en arena durante entrenamientos o campeonatos.',
    exampleRisk: 'Torceduras en arena, lesiones de hombro y caídas',
  },
  {
    id: 'softball',
    label: 'Softball',
    headline: 'Cobertura en diamante, corridas y fildeo',
    description:
      'Atención de emergencias y estudios de imagen por pelotazos, deslizamientos en bases o choques defensivos.',
    exampleRisk: 'Contusiones por impacto, fracturas en manos y tobillos',
  },
  {
    id: 'golf',
    label: 'Golf',
    headline: 'Tranquilidad en recorridos y campos de práctica',
    description:
      'Respaldo médico y atención domiciliaria ante accidentes en el campo, caídas en pendientes o impactos imprevistos.',
    exampleRisk: 'Lesiones por caída en recorrido e impactos accidentales',
  },
  {
    id: 'otros',
    label: 'Otros',
    headline: 'Respaldo multideporte para socios activos del CIVG',
    description:
      'Cobertura para otras disciplinas recreativas o entrenamientos funcionales realizados dentro o fuera de las instalaciones.',
    exampleRisk: 'Accidentes deportivos cotidianos, fracturas y traslados',
  },
];

export const BROKERS = [
  { name: 'Noel Yemes', license: 'CAA-00886' },
  { name: 'Marcos Malavé', license: 'CAA-00158' },
];

export const CONTACT_PHONE = '+58 424 934 6642';
export const CONTACT_PHONE_HREF = 'tel:+584249346642';
export const WHATSAPP_NUMBER_DIGITS = '584249346642';
export const CONTACT_EMAIL = 'noelyemes@gmail.com';
export const CONTACT_EMAIL_HREF = 'mailto:noelyemes@gmail.com';

export const POSTER_IMAGE_SRC = '/assets/aistudio/__127_00_0b8d2859.png';

export function formatUsd(amount) {
  const fixed = amount.toFixed(2);
  const [intPart, decPart] = fixed.split('.');
  const withThousands = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, '.');
  return `$${withThousands},${decPart}`;
}

export function calculatePremium(policiesCount) {
  if (!Number.isFinite(policiesCount) || policiesCount <= 0) return 0;
  return Math.round(policiesCount) * ANNUAL_PREMIUM_USD;
}

export function calculateScenarioImpact(scenario) {
  const totalInvoiceUsd = scenario.items.reduce((sum, item) => sum + item.costUsd, 0);
  const coveredByGmaUsd = Math.min(totalInvoiceUsd, GMA_LIMIT_USD);
  const outOfPocketWithPolicyUsd = Math.max(0, totalInvoiceUsd - GMA_LIMIT_USD);
  const netSavingsAfterPremiumUsd = coveredByGmaUsd - ANNUAL_PREMIUM_USD;

  return {
    totalInvoiceUsd,
    coveredByGmaUsd,
    outOfPocketWithPolicyUsd,
    netSavingsAfterPremiumUsd,
  };
}

export function normalizeApplicantsCount(value) {
  if (!Number.isFinite(value)) return MIN_APPLICANTS;
  const rounded = Math.round(value);
  return Math.min(MAX_APPLICANTS, Math.max(MIN_APPLICANTS, rounded));
}

export function validateApplicantsCount(value) {
  if (value === undefined) return null;
  if (
    !Number.isFinite(value) ||
    !Number.isInteger(value) ||
    value < MIN_APPLICANTS ||
    value > MAX_APPLICANTS
  ) {
    return `Ingresa entre ${MIN_APPLICANTS} y ${MAX_APPLICANTS} solicitantes.`;
  }
  return null;
}

export function calculateBagSummary(items) {
  return items.reduce(
    (acc, item) => ({
      totalPolicies: acc.totalPolicies + item.applicantsCount * item.qty,
      totalUsd: acc.totalUsd + item.unitPremiumUsd * item.applicantsCount * item.qty,
    }),
    { totalPolicies: 0, totalUsd: 0 }
  );
}

export function validateDocumentFile(file) {
  if (!file) {
    return 'Captura o adjunta una foto de tu C.I. o Pasaporte.';
  }
  if (!file.fileType || !file.fileType.toLowerCase().startsWith('image/')) {
    return 'El documento debe ser una imagen válida (JPG, PNG o WebP).';
  }
  if (
    !Number.isFinite(file.fileSize) ||
    file.fileSize <= 0 ||
    file.fileSize > MAX_DOCUMENT_BYTES
  ) {
    return 'La imagen del documento no puede superar los 10 MB.';
  }
  return null;
}

export function formatFileSize(bytes) {
  if (!Number.isFinite(bytes) || bytes <= 0) return '0 KB';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function validateEnrollmentForm(input) {
  const errors = {};

  if (!input.fullName.trim() || input.fullName.trim().length < 3) {
    errors.fullName = 'Ingresa tu nombre y apellido completo.';
  }

  if (!input.memberId.trim() || input.memberId.trim().length < 2) {
    errors.memberId = 'Indica tu número de socio o carnet del CIVG.';
  }

  const digits = input.phone.replace(/\D/g, '');
  if (digits.length < 7) {
    errors.phone = 'Ingresa un teléfono de contacto válido (mínimo 7 dígitos).';
  }

  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(input.email.trim())) {
    errors.email = 'Ingresa un correo electrónico válido.';
  }

  const applicantsError = validateApplicantsCount(input.applicantsCount);
  if (applicantsError) {
    errors.applicantsCount = applicantsError;
  }

  const docError = validateDocumentFile(input.document);
  if (docError) {
    errors.document = docError;
  }

  return {
    isValid: Object.keys(errors).length === 0,
    errors,
  };
}

export function buildEnrollmentWhatsAppText(params) {
  const count = normalizeApplicantsCount(params.applicantsCount);
  const discLabel =
    DISCIPLINES.find((d) => d.id === params.discipline)?.label ??
    params.discipline;
  const totalUsd = calculatePremium(count);
  const docLabel = params.documentType
    ? DOCUMENT_TYPE_LABELS[params.documentType]
    : null;

  const lines = [
    'Hola, solicito emisión de la Póliza de Accidentes para Deportistas CIVG:',
    params.refCode ? `Referencia: ${params.refCode}` : null,
    `Nombre: ${params.fullName.trim()}`,
    `N° Socio CIVG: ${params.memberId.trim()}`,
    `Teléfono: ${params.phone.trim()}`,
    `Correo: ${params.email.trim()}`,
    `Número de solicitantes: ${count} ${count === 1 ? 'solicitante' : 'solicitantes'}`,
    `Disciplina principal: ${discLabel}`,
    docLabel
      ? `Documento: ${docLabel}${params.documentFileName ? ` (${params.documentFileName})` : ''}`
      : null,
    `Prima anual: ${formatUsd(totalUsd)}`,
  ].filter(Boolean);

  return lines.join('\n');
}

export function buildEnrollmentWhatsAppUrl(params) {
  const text = buildEnrollmentWhatsAppText(params);
  return `https://wa.me/${WHATSAPP_NUMBER_DIGITS}?text=${encodeURIComponent(text)}`;
}

export function buildBagWhatsAppText(items, context) {
  const summary = calculateBagSummary(items);
  const itemLines = items.map((item) => {
    const discLabel =
      DISCIPLINES.find((d) => d.id === item.discipline)?.label ??
      item.discipline;
    const lineTotal = item.unitPremiumUsd * item.applicantsCount * item.qty;
    const applicantsLabel = `${item.applicantsCount} ${
      item.applicantsCount === 1 ? 'solicitante' : 'solicitantes'
    }`;
    return `- ${item.qty}x ${applicantsLabel} (${discLabel}): ${formatUsd(lineTotal)}`;
  });

  const docLine = context?.document
    ? `Documento: ${DOCUMENT_TYPE_LABELS[context.document.type]} (${context.document.fileName})`
    : null;

  const lines = [
    'Hola, quiero solicitar la emisión de las siguientes pólizas CIVG Deportistas:',
    ...itemLines,
    context?.fullName?.trim() ? `Nombre: ${context.fullName.trim()}` : null,
    context?.memberId?.trim() ? `N° Socio CIVG: ${context.memberId.trim()}` : null,
    context?.phone?.trim() ? `Teléfono: ${context.phone.trim()}` : null,
    context?.email?.trim() ? `Correo: ${context.email.trim()}` : null,
    docLine,
    `Total: ${summary.totalPolicies} ${
      summary.totalPolicies === 1 ? 'póliza' : 'pólizas'
    } · ${formatUsd(summary.totalUsd)} / año`,
  ].filter(Boolean);

  return lines.join('\n');
}

export function buildBagWhatsAppUrl(items, context) {
  const text = buildBagWhatsAppText(items, context);
  return `https://wa.me/${WHATSAPP_NUMBER_DIGITS}?text=${encodeURIComponent(text)}`;
}

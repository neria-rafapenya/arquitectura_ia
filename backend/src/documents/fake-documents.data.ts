export type FakeDocument = {
  id: string;
  title: string;
  expediente: string;
  category: 'juridico' | 'rrhh' | 'contratacion' | 'subvenciones';
  date: string;
  fileName: string;
  sourceType: 'pdf' | 'ocr';
  status: string;
  content: string;
  metadata: Record<string, string | number>;
};

export const FAKE_DOCUMENTS: FakeDocument[] = [
  {
    id: 'DOC-JUR-2024-15-01',
    title: 'Demanda inicial - Expediente 2024-15',
    expediente: '2024-15',
    category: 'juridico',
    date: '2024-02-11',
    fileName: 'demanda_2024_15.pdf',
    sourceType: 'pdf',
    status: 'abierto',
    content:
      'El Ayuntamiento de San Jeronimo presenta demanda por incumplimiento contractual contra Construcciones Delta SA por retraso de 74 dias en la obra del Centro Civico Norte. Se reclaman 124000 euros por penalizaciones y gastos tecnicos.',
    metadata: { area: 'Asesoria Juridica', referencia: 'JUR-15-A' },
  },
  {
    id: 'DOC-JUR-2024-15-02',
    title: 'Resolucion cautelar - Expediente 2024-15',
    expediente: '2024-15',
    category: 'juridico',
    date: '2024-03-02',
    fileName: 'resolucion_cautelar_2024_15.pdf',
    sourceType: 'pdf',
    status: 'en curso',
    content:
      'El Juzgado Contencioso Administrativo numero 4 acuerda medida cautelar parcial y requiere plan de regularizacion de plazos en 10 dias habiles. No se suspende la reclamacion economica principal.',
    metadata: { area: 'Juzgado CA4', referencia: 'JUR-15-R1' },
  },
  {
    id: 'DOC-JUR-2024-15-03',
    title: 'Acta de reunion tecnica - Expediente 2024-15',
    expediente: '2024-15',
    category: 'juridico',
    date: '2024-03-10',
    fileName: 'acta_tecnica_2024_15.pdf',
    sourceType: 'ocr',
    status: 'en revision',
    content:
      'Acta escaneada. OCR extraido manualmente: Se identifican 6 incidencias criticas de seguridad y 3 incumplimientos de hitos. Se propone audiencia de conciliacion el 25 de marzo de 2024.',
    metadata: { area: 'Infraestructura', referencia: 'ACT-TEC-8841' },
  },
  {
    id: 'DOC-JUR-2024-15-04',
    title: 'Informe tecnico pericial',
    expediente: '2024-15',
    category: 'juridico',
    date: '2024-03-14',
    fileName: 'informe_pericial_2024_15.pdf',
    sourceType: 'pdf',
    status: 'emitido',
    content:
      'El informe pericial cuantifica sobrecoste de 48750 euros por desviaciones en cimentacion y certifica incumplimiento del pliego tecnico en tres partidas.',
    metadata: { area: 'Peritaje Externo', referencia: 'INF-PER-15' },
  },
  {
    id: 'DOC-RRH-2024-22-01',
    title: 'Solicitud acumulada de vacaciones',
    expediente: '2024-22',
    category: 'rrhh',
    date: '2024-01-18',
    fileName: 'vacaciones_2024_22.pdf',
    sourceType: 'pdf',
    status: 'aprobado parcial',
    content:
      'Solicitud de 24 dias naturales para personal tecnico de operaciones. RRHH aprueba 18 dias y reprograma 6 por cobertura minima del servicio.',
    metadata: { area: 'RRHH', referencia: 'RRHH-VAC-22' },
  },
  {
    id: 'DOC-RRH-2024-22-02',
    title: 'Acta disciplinaria interna',
    expediente: '2024-22',
    category: 'rrhh',
    date: '2024-02-03',
    fileName: 'acta_disciplinaria_2024_22.pdf',
    sourceType: 'ocr',
    status: 'abierto',
    content:
      'OCR de acta firmada. Se registra reincidencia de ausencias no justificadas en dos empleados del turno B. Se propone sancion de 3 dias sin empleo ni sueldo.',
    metadata: { area: 'Comision Disciplinaria', referencia: 'RRHH-SAN-22' },
  },
  {
    id: 'DOC-RRH-2024-22-03',
    title: 'Nominas ajuste IPC Q1',
    expediente: '2024-22',
    category: 'rrhh',
    date: '2024-03-28',
    fileName: 'nominas_ipc_q1_2024.pdf',
    sourceType: 'pdf',
    status: 'cerrado',
    content:
      'Aplicado ajuste salarial del 2.1% por IPC. Impacto mensual total: 18432 euros. Retroactividad abonada en marzo.',
    metadata: { area: 'Nominas', referencia: 'RRHH-NOM-Q1' },
  },
  {
    id: 'DOC-RRH-2024-22-04',
    title: 'Informe de absentismo',
    expediente: '2024-22',
    category: 'rrhh',
    date: '2024-04-07',
    fileName: 'informe_absentismo_2024_22.pdf',
    sourceType: 'pdf',
    status: 'emitido',
    content:
      'Tasa de absentismo acumulada del 5.7%. Areas con mayor impacto: mantenimiento y atencion ciudadana. Recomendacion de plan preventivo trimestral.',
    metadata: { area: 'Analitica RRHH', referencia: 'RRHH-ABS-22' },
  },
  {
    id: 'DOC-CON-2024-08-01',
    title: 'Pliego tecnico licitacion software',
    expediente: '2024-08',
    category: 'contratacion',
    date: '2024-01-09',
    fileName: 'pliego_tecnico_2024_08.pdf',
    sourceType: 'pdf',
    status: 'publicado',
    content:
      'Pliego para contrato de modernizacion de plataforma documental por 420000 euros, con duracion de 18 meses y SLA del 99.5%.',
    metadata: { area: 'Contratacion', referencia: 'CON-PT-08' },
  },
  {
    id: 'DOC-CON-2024-08-02',
    title: 'Acta mesa de contratacion',
    expediente: '2024-08',
    category: 'contratacion',
    date: '2024-02-05',
    fileName: 'acta_mesa_2024_08.pdf',
    sourceType: 'ocr',
    status: 'en valoracion',
    content:
      'OCR: Se admiten 4 ofertas. La oferta de NovaTech obtiene 87 puntos sobre 100 y pasa a fase final junto con Indra Public Sector.',
    metadata: { area: 'Mesa Contratacion', referencia: 'CON-AM-08' },
  },
  {
    id: 'DOC-CON-2024-08-03',
    title: 'Resolucion adjudicacion provisional',
    expediente: '2024-08',
    category: 'contratacion',
    date: '2024-02-27',
    fileName: 'adjudicacion_provisional_2024_08.pdf',
    sourceType: 'pdf',
    status: 'provisional',
    content:
      'Se adjudica provisionalmente a NovaTech Solutions por 398500 euros. Queda pendiente aportacion de garantia definitiva en 10 dias.',
    metadata: { area: 'Contratacion', referencia: 'CON-ADJ-P-08' },
  },
  {
    id: 'DOC-CON-2024-08-04',
    title: 'Acta de incidencias de ejecucion',
    expediente: '2024-08',
    category: 'contratacion',
    date: '2024-04-11',
    fileName: 'incidencias_ejecucion_2024_08.pdf',
    sourceType: 'pdf',
    status: 'abierto',
    content:
      'Se reportan incidencias en integracion con firma electronica y retraso de 12 dias en hito de migracion documental.',
    metadata: { area: 'PMO Contrato', referencia: 'CON-INC-08' },
  },
  {
    id: 'DOC-SUB-2024-33-01',
    title: 'Solicitud subvencion transformacion digital',
    expediente: '2024-33',
    category: 'subvenciones',
    date: '2024-01-22',
    fileName: 'solicitud_subvencion_2024_33.pdf',
    sourceType: 'pdf',
    status: 'presentada',
    content:
      'Solicitud por importe de 650000 euros para programa de digitalizacion de archivo historico y automatizacion de tramites internos.',
    metadata: { area: 'Oficina Proyectos', referencia: 'SUB-SOL-33' },
  },
  {
    id: 'DOC-SUB-2024-33-02',
    title: 'Resolucion concesion parcial',
    expediente: '2024-33',
    category: 'subvenciones',
    date: '2024-03-01',
    fileName: 'resolucion_concesion_2024_33.pdf',
    sourceType: 'pdf',
    status: 'concedida parcial',
    content:
      'La administracion concedente aprueba 520000 euros. Condiciona 130000 euros restantes a la entrega de indicadores de impacto en 6 meses.',
    metadata: { area: 'Organo Concedente', referencia: 'SUB-RES-33' },
  },
  {
    id: 'DOC-SUB-2024-33-03',
    title: 'Informe de pago primer hito',
    expediente: '2024-33',
    category: 'subvenciones',
    date: '2024-03-26',
    fileName: 'pago_hito_1_2024_33.pdf',
    sourceType: 'pdf',
    status: 'pagado',
    content:
      'Se valida primer hito y se autoriza pago de 156000 euros. Documentacion justificativa completa y conforme.',
    metadata: { area: 'Intervencion', referencia: 'SUB-PAG-33-H1' },
  },
  {
    id: 'DOC-SUB-2024-33-04',
    title: 'Incidencia de elegibilidad de gasto',
    expediente: '2024-33',
    category: 'subvenciones',
    date: '2024-04-18',
    fileName: 'incidencia_elegibilidad_2024_33.pdf',
    sourceType: 'ocr',
    status: 'pendiente subsanacion',
    content:
      'OCR informe escaneado: Se detecta gasto no elegible de 18350 euros asociado a licencias fuera del periodo subvencionable. Se requiere subsanacion en 15 dias.',
    metadata: { area: 'Control Financiero', referencia: 'SUB-INC-33' },
  },
  {
    id: 'DOC-JUR-2024-15-05',
    title: 'Propuesta de acuerdo extrajudicial',
    expediente: '2024-15',
    category: 'juridico',
    date: '2024-04-20',
    fileName: 'acuerdo_extrajudicial_2024_15.pdf',
    sourceType: 'pdf',
    status: 'en negociacion',
    content:
      'La parte demandada propone acuerdo por 91000 euros y calendario de regularizacion de obra en 45 dias.',
    metadata: { area: 'Asesoria Juridica', referencia: 'JUR-AC-15' },
  },
  {
    id: 'DOC-RRH-2024-22-05',
    title: 'Solicitud de formacion ciberseguridad',
    expediente: '2024-22',
    category: 'rrhh',
    date: '2024-04-14',
    fileName: 'formacion_ciberseguridad_2024_22.pdf',
    sourceType: 'pdf',
    status: 'aprobado',
    content:
      'Plan formativo para 63 empleados en practicas de seguridad digital. Presupuesto aprobado: 22800 euros.',
    metadata: { area: 'Desarrollo de Personas', referencia: 'RRHH-FORM-22' },
  },
  {
    id: 'DOC-CON-2024-08-05',
    title: 'Acta de recepcion parcial',
    expediente: '2024-08',
    category: 'contratacion',
    date: '2024-04-25',
    fileName: 'recepcion_parcial_2024_08.pdf',
    sourceType: 'pdf',
    status: 'aceptado con reservas',
    content:
      'Se recepciona parcialmente el modulo de gestion documental. Se mantienen dos reservas por rendimiento en consulta avanzada.',
    metadata: { area: 'PMO Contrato', referencia: 'CON-REC-08' },
  },
  {
    id: 'DOC-SUB-2024-33-05',
    title: 'Seguimiento mensual de indicadores',
    expediente: '2024-33',
    category: 'subvenciones',
    date: '2024-04-30',
    fileName: 'indicadores_mensuales_2024_33.pdf',
    sourceType: 'pdf',
    status: 'enviado',
    content:
      'Indicadores de impacto: 42% de avance en digitalizacion de expedientes y reduccion media del 31% en tiempos de tramitacion interna.',
    metadata: { area: 'Oficina Proyectos', referencia: 'SUB-IND-33' },
  },
];

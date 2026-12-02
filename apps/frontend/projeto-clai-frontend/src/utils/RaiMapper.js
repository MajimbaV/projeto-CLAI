import { stringParaEnum } from './conversors.js';


const TIPOS_RELACIONAMENTO = {
  AFETIVO: 'Afetivo',
  AGRESSIVO: 'Agressivo',
  SOCIALIZADO: 'Socializado',
  ANTISSOCIAL: 'Antissocial',
  OUTROS: 'Outros',
};

const TIPOS_HABILIDADES_COGNITIVAS = {
  FOCO: 'Foco',
  MEMORIA: 'Memória',
  ATENCAO: 'Atenção',
  COMPREENSAO_GERAL: 'Compreensão geral',
  CRIATIVIDADE: 'Criatividade',
  RESPONSABILIDADES_SOCIAIS: 'Responsabilidades sociais',
  OUTROS: 'Outros',
};

const TIPOS_HABILIDADES_SOCIOEMOCIONAIS = {
  EMPATIA: 'Empatia',
  AUTOESTIMA: 'Autoestima',
  ETICA: 'Ética',
  AUTOCONHECIMENTO: 'Autoconhecimento',
  CONFIANCA: 'Confiança',
  COMPROMISSO: 'Compromisso',
  AUTONOMIA: 'Autonomia',
  CRIATIVIDADE: 'Criatividade',
  PACIENCIA: 'Paciência',
  OUTROS: 'Outros',
};

const NIVEIS_APRENDIZADO = {
  SATISFATORIO: 'Satisfatório',
  BOM: 'Bom',
  OTIMO: 'Ótimo',
};



function paraEnumBackend(valor, opcoes) {
  if (valor === null || valor === undefined || valor === '') return null;

  const chave = stringParaEnum(valor);
  const encontrado = Object.entries(opcoes).find(
    ([enumValue, label]) =>
      stringParaEnum(enumValue) === chave ||
      stringParaEnum(label) === chave,
  );

  return encontrado?.[0] ?? valor;
}

function paraValorVisual(valor, opcoes) {
  if (valor === null || valor === undefined) return '';

  const chave = stringParaEnum(valor);
  const encontrado = Object.entries(opcoes).find(
    ([enumValue, label]) =>
      stringParaEnum(enumValue) === chave ||
      stringParaEnum(label) === chave,
  );

  return encontrado?.[1] ?? valor;
}

function obterTipos(aspecto, valorLegado) {
  if (Array.isArray(aspecto)) return aspecto;
  if (Array.isArray(aspecto?.tipos)) return aspecto.tipos;
  if (Array.isArray(valorLegado)) return valorLegado;
  return [];
}

function obterValorAspecto(aspecto, propriedade, valorLegado) {
  if (aspecto && !Array.isArray(aspecto)) {
    return aspecto[propriedade] ?? valorLegado ?? '';
  }
  return valorLegado ?? '';
}

function mapearAspectoParaForm(aspecto, tiposLegados, outrosLegado, comentarioLegado, opcoes) {
  return {
    tipos: obterTipos(aspecto, tiposLegados).map((tipo) =>
      paraValorVisual(tipo, opcoes),
    ),
    outros: obterValorAspecto(aspecto, 'outros', outrosLegado),
    comentario: obterValorAspecto(aspecto, 'comentario', comentarioLegado),
  };
}

function mapearAspectoParaDTO(tipos, outros, comentario, opcoes) {
  const tiposConvertidos = (Array.isArray(tipos) ? tipos : [])
    .map((tipo) => paraEnumBackend(tipo, opcoes))
    .filter((tipo) => tipo !== null);

  return {
    tipos: tiposConvertidos,
    outros: tiposConvertidos.includes('OUTROS') ? (outros || null) : null,
    comentario: comentario || null,
  };
}

function normalizarHabilidadeParaForm(habilidade = {}) {
  return {
    habilidadeDesenvolvida: habilidade.habilidadeDesenvolvida ?? '',
    nivelAprendizado: paraValorVisual(
      habilidade.nivelAprendizado,
      NIVEIS_APRENDIZADO,
    ),
    observacoes: habilidade.observacoes ?? '',
  };
}

function normalizarHabilidadeParaDTO(habilidade = {}) {
  return {
    habilidadeDesenvolvida: habilidade.habilidadeDesenvolvida ?? '',
    nivelAprendizado: paraEnumBackend(
      habilidade.nivelAprendizado,
      NIVEIS_APRENDIZADO,
    ),
    observacoes: habilidade.observacoes || null,
  };
}

export function mapearParaRaiForm(raiDTO) {
  const dados = raiDTO ?? {};
  const relacionamento = mapearAspectoParaForm(
    dados.relacionamento,
    dados.relacionamento,
    dados.relacionamentoOutro,
    dados.comentarioRelacionamento,
    TIPOS_RELACIONAMENTO,
  );
  const habilidadesCognitivas = mapearAspectoParaForm(
    dados.habilidadesCognitivas,
    dados.habilidadesCognitivas,
    dados.habilidadesCognitivasOutro,
    dados.comentarioHabilidadesCognitivas,
    TIPOS_HABILIDADES_COGNITIVAS,
  );
  const habilidadesSocioemocionais = mapearAspectoParaForm(
    dados.habilidadesSocioemocionais,
    dados.habilidadesSocioemocionais,
    dados.habilidadesSocioemocionaisOutro,
    dados.comentarioHabilidadesSocioemocionais,
    TIPOS_HABILIDADES_SOCIOEMOCIONAIS,
  );
  const habilidades = Array.isArray(dados.habilidadesDesenvolvidas)
    ? dados.habilidadesDesenvolvidas
    : dados.habilidadesCompetencias;

  return {
    id: dados.id ?? '',
    alunoId: dados.alunoId ?? '',
    peiId: dados.peiId ?? '',
    peaId: dados.peaId ?? '',
    alunoNome: dados.alunoNome ?? '',
    alunoMatricula: dados.alunoMatricula ?? '',
    curso: dados.curso ?? '',
    componenteCurricular: dados.componenteCurricular ?? '',
    periodoLetivo: dados.semestreAno ?? dados.periodoLetivo ?? '',
    docente: dados.docente ?? '',
    relacionamento: relacionamento.tipos,
    relacionamentoOutro: relacionamento.outros,
    comentarioRelacionamento: relacionamento.comentario,
    habilidadesCognitivas: habilidadesCognitivas.tipos,
    habilidadesCognitivasOutro: habilidadesCognitivas.outros,
    comentarioHabilidadesCognitivas: habilidadesCognitivas.comentario,
    habilidadesSocioemocionais: habilidadesSocioemocionais.tipos,
    habilidadesSocioemocionaisOutro: habilidadesSocioemocionais.outros,
    comentarioHabilidadesSocioemocionais: habilidadesSocioemocionais.comentario,
    avancosGerais: dados.avancosGerais ?? '',
    dificuldadesAprendizagem: dados.dificuldadesAprendizagem ?? '',
    fatoresExternos: dados.fatoresExternos ?? '',
    habilidadesCompetencias: Array.isArray(habilidades)
      ? habilidades.map(normalizarHabilidadeParaForm)
      : [],
    parecer: dados.parecer ?? '',
    data: dados.data ?? '',
    statusAtivo: dados.statusAtivo ?? true,
  };
}

export function mapearParaRaiUpdateDTO(dadosRai = {}, alunoId, peaId) {
  const dados = dadosRai ?? {};
  const relacionamento = mapearAspectoParaDTO(
    dados.relacionamento,
    dados.relacionamentoOutro,
    dados.comentarioRelacionamento,
    TIPOS_RELACIONAMENTO,
  );
  const habilidadesCognitivas = mapearAspectoParaDTO(
    dados.habilidadesCognitivas,
    dados.habilidadesCognitivasOutro,
    dados.comentarioHabilidadesCognitivas,
    TIPOS_HABILIDADES_COGNITIVAS,
  );
  const habilidadesSocioemocionais = mapearAspectoParaDTO(
    dados.habilidadesSocioemocionais,
    dados.habilidadesSocioemocionaisOutro,
    dados.comentarioHabilidadesSocioemocionais,
    TIPOS_HABILIDADES_SOCIOEMOCIONAIS,
  );
  const habilidades = Array.isArray(dados.habilidadesCompetencias)
    ? dados.habilidadesCompetencias
    : dados.habilidadesDesenvolvidas;

  return {
    alunoId: alunoId ?? null,
    peaId: peaId ?? null,
    relacionamento,
    habilidadesCognitivas,
    habilidadesSocioemocionais,
    avancosGerais: dados.avancosGerais || null,
    dificuldadesAprendizagem: dados.dificuldadesAprendizagem || null,
    fatoresExternos: dados.fatoresExternos || null,
    habilidadesDesenvolvidas: Array.isArray(habilidades)
      ? habilidades.map(normalizarHabilidadeParaDTO)
      : [],
    parecer: dados.parecer || null,
    data: dados.data || null,
  };
}

export function mapearParaRaiDTO(dadosRai = {}) {
  const relacionamento = mapearAspectoParaDTO(
    dadosRai.relacionamento,
    dadosRai.relacionamentoOutro,
    dadosRai.comentarioRelacionamento,
    TIPOS_RELACIONAMENTO,
  );
  const habilidadesCognitivas = mapearAspectoParaDTO(
    dadosRai.habilidadesCognitivas,
    dadosRai.habilidadesCognitivasOutro,
    dadosRai.comentarioHabilidadesCognitivas,
    TIPOS_HABILIDADES_COGNITIVAS,
  );
  const habilidadesSocioemocionais = mapearAspectoParaDTO(
    dadosRai.habilidadesSocioemocionais,
    dadosRai.habilidadesSocioemocionaisOutro,
    dadosRai.comentarioHabilidadesSocioemocionais,
    TIPOS_HABILIDADES_SOCIOEMOCIONAIS,
  );
  const habilidades = Array.isArray(dadosRai.habilidadesCompetencias)
    ? dadosRai.habilidadesCompetencias
    : dadosRai.habilidadesDesenvolvidas;

  return {
    alunoId: dadosRai.alunoId ?? null,
    peaId: dadosRai.peaId ?? null,
    relacionamento,
    habilidadesCognitivas,
    habilidadesSocioemocionais,
    avancosGerais: dadosRai.avancosGerais || null,
    dificuldadesAprendizagem: dadosRai.dificuldadesAprendizagem || null,
    fatoresExternos: dadosRai.fatoresExternos || null,
    habilidadesDesenvolvidas: Array.isArray(habilidades)
      ? habilidades.map(normalizarHabilidadeParaDTO)
      : [],
    parecer: dadosRai.parecer || null,
    data: dadosRai.data || null,
    statusAtivo: dadosRai.statusAtivo ?? true,
  };
}

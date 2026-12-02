

export function mapearParaPeiUpdateDTO(pei = {}) {
  return {
    historico: pei.historico ?? "",
    necessidadesEspecificas: pei.necessidadesEspecificas ?? "",
    conhecimentosHabilidadesInteresses:
      pei.conhecimentosHabilidadesCapacidadesInteressesNecessidades ??
      pei.conhecimentosHabilidadesInteresses ??
      "",
    dificuldadesApresentadas: pei.dificuldadesApresentadas ?? "",
    propostasAdaptacoes:
      pei.propostasAdaptacoesCurriculares ?? pei.propostasAdaptacoes ?? "",
  };
}

export function mapearParaPeiDTO(pei = {}, alunoId) {
  const camposAtualizaveis = mapearParaPeiUpdateDTO(pei);

  return {
    alunoId,
    historico: camposAtualizaveis.historico || null,
    necessidadesEspecificas: camposAtualizaveis.necessidadesEspecificas || null,
    conhecimentosHabilidadesInteresses:
      camposAtualizaveis.conhecimentosHabilidadesInteresses || null,
    dificuldadesApresentadas: camposAtualizaveis.dificuldadesApresentadas || null,
    propostasAdaptacoes: camposAtualizaveis.propostasAdaptacoes || null,
    ativo: true,
  };
}

export function mapearParaPeiForm(peiDTO) {
  if (!peiDTO) {
    return {
      historico: "",
      necessidadesEspecificas: "",
      conhecimentosHabilidadesCapacidadesInteressesNecessidades: "",
      dificuldadesApresentadas: "",
      propostasAdaptacoesCurriculares: "",
    };
  }

  return {
    historico: peiDTO.historico ?? "",
    necessidadesEspecificas: peiDTO.necessidadesEspecificas ?? "",
    conhecimentosHabilidadesCapacidadesInteressesNecessidades:
      peiDTO.conhecimentosHabilidadesInteresses ??
      peiDTO.conhecimentosHabilidadesCapacidadesInteressesNecessidades ??
      "",
    dificuldadesApresentadas: peiDTO.dificuldadesApresentadas ?? "",
    propostasAdaptacoesCurriculares:
      peiDTO.propostasAdaptacoes ??
      peiDTO.propostasAdaptacoesCurriculares ??
      "",
  };
}
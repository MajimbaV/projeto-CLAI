export function mapearParaPeaUpdateDTO(pea = {}, alunoId, peiId) {
  const dados = pea ?? {};

  return {
    alunoId,
    peiId,
    componenteCurricular: dados.componenteCurricular ?? "",
    semestreAno: dados.semestreAno ?? "",
    docente: dados.docente ?? "",
    objetivoGeral: dados.objetivoGeral ?? "",
    objetivosEspecificos: dados.objetivosEspecificos ?? "",
    conteudosProgramaticos: dados.conteudosProgramaticos ?? "",
    metodologia: dados.metodologia ?? "",
    avaliacao: dados.avaliacao ?? "",
    bibliografiaBasica: dados.bibliografiaBasica ?? "",
    bibliografiaComplementar: dados.bibliografiaComplementar ?? "",
  };
}

export function mapearParaPeaDTO(pea = {}, alunoId, peiId) {
  const dados = pea ?? {};

  return {
    alunoId,
    peiId,
    componenteCurricular: dados.componenteCurricular || null,
    semestreAno: dados.semestreAno || null,
    docente: dados.docente || null,
    objetivoGeral: dados.objetivoGeral || null,
    objetivosEspecificos: dados.objetivosEspecificos || null,
    conteudosProgramaticos: dados.conteudosProgramaticos || null,
    metodologia: dados.metodologia || null,
    avaliacao: dados.avaliacao || null,
    bibliografiaBasica: dados.bibliografiaBasica || null,
    bibliografiaComplementar: dados.bibliografiaComplementar || null,
  };
}

export function mapearParaPeaForm(peaDTO) {
  if (!peaDTO) {
    return {
      alunoId: "",
      peiId: "",
      componenteCurricular: "",
      semestreAno: "",
      docente: "",
      objetivoGeral: "",
      objetivosEspecificos: "",
      conteudosProgramaticos: "",
      metodologia: "",
      avaliacao: "",
      bibliografiaBasica: "",
      bibliografiaComplementar: "",
    };
  }

  return {
    alunoId: peaDTO.alunoId ?? "",
    peiId: peaDTO.peiId ?? "",
    componenteCurricular: peaDTO.componenteCurricular ?? "",
    semestreAno: peaDTO.semestreAno ?? "",
    docente: peaDTO.docente ?? "",
    objetivoGeral: peaDTO.objetivoGeral ?? "",
    objetivosEspecificos: peaDTO.objetivosEspecificos ?? "",
    conteudosProgramaticos: peaDTO.conteudosProgramaticos ?? "",
    metodologia: peaDTO.metodologia ?? "",
    avaliacao: peaDTO.avaliacao ?? "",
    bibliografiaBasica: peaDTO.bibliografiaBasica ?? "",
    bibliografiaComplementar: peaDTO.bibliografiaComplementar ?? "",
  };
}

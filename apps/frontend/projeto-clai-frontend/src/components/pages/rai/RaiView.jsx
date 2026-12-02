import { useState } from "react";
import {
  HiOutlineArchive,
  HiOutlineCheck,
  HiOutlinePencilAlt,
} from "react-icons/hi";
import { Can } from "../../auth/Can";

import { mapearParaRaiForm } from "../../../utils/RaiMapper";

import "./RaiView.css";

function exibir(valor) {
  if (Array.isArray(valor)) {
    return valor.length > 0 ? valor.join(", ") : "Não informado";
  }

  if (valor === null || valor === undefined || valor === "") {
    return "Não informado";
  }

  return valor;
}

function formatarData(data) {
  if (!data) return "Não informado";

  const texto = String(data);
  const partes = texto.slice(0, 10).split("-");

  if (partes.length !== 3 || partes[0].length !== 4) return texto;

  const [ano, mes, dia] = partes;
  return `${dia}/${mes}/${ano}`;
}

function CampoExibicao({ label, valor, largo = false }) {
  return (
    <div className={`rai-view-campo ${largo ? "rai-view-campo-largo" : ""}`}>
      <span className="rai-view-label">{label}</span>
      <div className="rai-view-valor">{exibir(valor)}</div>
    </div>
  );
}

function SecaoSanfona({ titulo, children, padraoAberto = false }) {
  const [aberta, setAberta] = useState(padraoAberto);

  return (
    <section className="rai-view-section">
      <button
        type="button"
        className="rai-view-section-toggle"
        onClick={() => setAberta((atual) => !atual)}
        aria-expanded={aberta}
      >
        <span className="rai-view-section-title">{titulo}</span>

        <span
          className={`rai-view-section-chevron ${aberta ? "expandido" : ""}`}
          aria-hidden="true"
        >
          ▼
        </span>
      </button>

      {aberta && <div className="rai-view-section-panel">{children}</div>}
    </section>
  );
}

function GrupoObservado({ titulo, selecionados, outro, comentario }) {
  return (
    <div className="rai-view-grupo-observado">
      <CampoExibicao label={titulo} valor={selecionados} />

      {selecionados?.includes("Outros") && (
        <CampoExibicao label="Outros" valor={outro} />
      )}

      <CampoExibicao label="Comentário" valor={comentario} largo />
    </div>
  );
}

function possuiDadosHabilidade(habilidade) {
  return Boolean(
    habilidade?.habilidadeDesenvolvida ||
    habilidade?.nivelAprendizado ||
    habilidade?.observacoes,
  );
}

export default function RaiView({ dados, onEdit, onDelete, onAtivar }) {
  if (!dados) {
    return <p className="rai-view-vazio">Nenhum dado encontrado.</p>;
  }

  const podeEditar =
    dados.statusAtivo !== false && typeof onEdit === "function";
  const podeArquivar =
    dados.statusAtivo === true && typeof onDelete === "function";
  const podeAtivar =
    dados.statusAtivo === false && typeof onAtivar === "function";
  const exibirRodape = podeEditar || podeArquivar || podeAtivar;

  const dadosFormatados = mapearParaRaiForm(dados);

  const habilidades = Array.isArray(dadosFormatados.habilidadesCompetencias)
    ? dadosFormatados.habilidadesCompetencias
        .map((habilidade, index) => ({ habilidade, index }))
        .filter(({ habilidade }) => possuiDadosHabilidade(habilidade))
    : [];

  return (
    <div className="rai-view-container">
      {/* <DadosPeaAssociado dados={dados} /> */}

      <SecaoSanfona titulo="1. Aspectos observados" padraoAberto>
        <div className="rai-view-lista-grupos">
          <GrupoObservado
            titulo="Relacionamento"
            selecionados={dadosFormatados.relacionamento}
            outro={dadosFormatados.relacionamentoOutro}
            comentario={dadosFormatados.comentarioRelacionamento}
          />

          <GrupoObservado
            titulo="Principais habilidades cognitivas"
            selecionados={dadosFormatados.habilidadesCognitivas}
            outro={dadosFormatados.habilidadesCognitivasOutro}
            comentario={dadosFormatados.comentarioHabilidadesCognitivas}
          />

          <GrupoObservado
            titulo="Principais habilidades socioemocionais"
            selecionados={dadosFormatados.habilidadesSocioemocionais}
            outro={dadosFormatados.habilidadesSocioemocionaisOutro}
            comentario={dadosFormatados.comentarioHabilidadesSocioemocionais}
          />
        </div>
      </SecaoSanfona>

      <SecaoSanfona titulo="2. Acompanhamento do estudante no período">
        <div className="rai-view-grid">
          <CampoExibicao
            label="Avanços gerais do(a) estudante no período"
            valor={dadosFormatados.avancosGerais}
            largo
          />

          <CampoExibicao
            label="Dificuldades de aprendizagem observadas"
            valor={dadosFormatados.dificuldadesAprendizagem}
            largo
          />

          <CampoExibicao
            label="Fatores externos que influenciam o processo escolar"
            valor={dadosFormatados.fatoresExternos}
            largo
          />
        </div>
      </SecaoSanfona>

      <SecaoSanfona titulo="3. Habilidades e competências desenvolvidas">
        {habilidades.length === 0 ? (
          <p className="rai-view-vazio-secao">
            Nenhuma habilidade ou competência foi registrada.
          </p>
        ) : (
          <div className="rai-view-habilidades-lista">
            {habilidades.map(({ habilidade, index }) => (
              <article className="rai-view-habilidade" key={index}>
                <h3>Habilidade desenvolvida {index + 1}</h3>

                <div className="rai-view-grid">
                  <CampoExibicao
                    label="Habilidade desenvolvida"
                    valor={habilidade.habilidadeDesenvolvida}
                    largo
                  />

                  <CampoExibicao
                    label="Nível de aprendizado"
                    valor={habilidade.nivelAprendizado}
                  />

                  <CampoExibicao
                    label="Observações"
                    valor={habilidade.observacoes}
                    largo
                  />
                </div>
              </article>
            ))}
          </div>
        )}
      </SecaoSanfona>

      <SecaoSanfona titulo="4. Parecer">
        <div className="rai-view-grid">
          <CampoExibicao
            label="Parecer do(a) docente"
            valor={dadosFormatados.parecer}
            largo
          />
        </div>
      </SecaoSanfona>

      <SecaoSanfona titulo="5. Finalização">
        <div className="rai-view-grid">
          <CampoExibicao label="Data" valor={formatarData(dadosFormatados.data)} />
        </div>
      </SecaoSanfona>

      {exibirRodape && (
        <div className="rai-view-rodape">
          {podeArquivar && (
            <Can roles={["CLAI_ADMIN", "PROFESSOR"]}>
              <button
                type="button"
                className="rai-view-btn-arquivar"
                onClick={() => onDelete(dados)}
              >
                <HiOutlineArchive className="action-icon" />
                <span>Arquivar RAI</span>
              </button>
            </Can>
          )}

          {podeAtivar && (
            <Can roles={["CLAI_ADMIN", "PROFESSOR"]}>
              <button
                type="button"
                className="rai-view-btn-ativar"
                onClick={() => onAtivar(dados)}
              >
                <HiOutlineCheck className="action-icon" />
                <span>Ativar RAI</span>
              </button>
            </Can>
          )}

          {podeEditar && (
            <Can roles={["CLAI_ADMIN", "CLAI_USER", "PROFESSOR"]}>
              <button
                type="button"
                className="rai-view-btn-editar"
                onClick={() => onEdit(dadosFormatados)}
              >
                <HiOutlinePencilAlt className="action-icon" />
                <span>Editar este RAI</span>
              </button>
            </Can>
          )}
        </div>
      )}
    </div>
  );
}

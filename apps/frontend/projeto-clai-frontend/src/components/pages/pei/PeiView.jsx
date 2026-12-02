import { useState } from "react";
import { HiOutlinePencilAlt } from "react-icons/hi";
import { Can } from "../../auth/Can";

import "./PeiView.css";

const ValorNulo = () => (
  <span className="pei-view-valor-vazio">Não informado</span>
);

const CampoExibicao = ({ label, valor, largo = false }) => (
  <div className={`pei-view-campo ${largo ? "pei-view-campo-largo" : ""}`}>
    <span className="pei-view-label">{label}</span>
    <div className="pei-view-valor">
      {valor !== null && valor !== undefined && valor !== "" ? (
        valor
      ) : (
        <ValorNulo />
      )}
    </div>
  </div>
);

const SecaoSanfona = ({ titulo, children, padraoAberto = false }) => {
  const [aberta, setAberta] = useState(padraoAberto);

  return (
    <section className="pei-view-section">
      <button
        type="button"
        className="pei-view-section-toggle"
        onClick={() => setAberta((atual) => !atual)}
        aria-expanded={aberta}
      >
        <span className="pei-view-section-title">{titulo}</span>
        <span
          className={`pei-view-section-chevron ${aberta ? "expandido" : ""}`}
        >
          ▼
        </span>
      </button>

      {aberta && <div className="pei-view-section-panel">{children}</div>}
    </section>
  );
};

const SecaoMetadados = ({ dados = {} }) => {
  return (
    <div className="pei-view-metadados">
      <div className="pei-view-metadados-grupo">
        <div className="pei-view-metadado-item">
          <span className="pei-view-metadado-label">Período de Elaboração</span>
          <span className="pei-view-metadado-valor">
            {dados.periodoPei || "N/A"}
          </span>
        </div>

        {typeof dados.statusAtivo === "boolean" && (
          <div className="pei-view-metadado-item">
            <span className="pei-view-metadado-label">Situação</span>
            <span
              className={`pei-view-badge-situacao ${
                dados.statusAtivo ? "ativa" : "inativa"
              }`}
            >
              {dados.statusAtivo ? "Ativo" : "Inativo"}
            </span>
          </div>
        )}
      </div>
    </div>
  );
};

export default function PeiView({ dados, onEdit }) {
  if (!dados) {
    return <p>Nenhum dado encontrado.</p>;
  }

  const conhecimentosHabilidades =
    dados.conhecimentosHabilidadesInteresses ??
    dados.conhecimentosHabilidadesCapacidadesInteressesNecessidades ??
    dados.conhecimentosHabilidadesCapacidadesInteresses;
  const propostasAdaptacoes =
    dados.propostasAdaptacoes ?? dados.propostasAdaptacoesCurriculares;

  return (
    <div className="pei-view-container">
      {/* Cabeçalho / Metadados */}
      <SecaoMetadados dados={dados} />

      <SecaoSanfona titulo="1. Histórico (antes e na instituição)" padraoAberto>
        <div className="pei-view-grid">
          <CampoExibicao
            label="Histórico do estudante"
            valor={dados.historico}
            largo
          />
        </div>

        <p className="pei-view-note">
          Preenchido pela Equipe Pedagógica, Assistência Estudantil e CLAI.
        </p>
      </SecaoSanfona>

      <SecaoSanfona titulo="2. Necessidades Específicas">
        <div className="pei-view-grid">
          <CampoExibicao
            label="Descrição das necessidades específicas"
            valor={dados.necessidadesEspecificas}
            largo
          />
        </div>

        <p className="pei-view-note">
          Preenchido pela Equipe Pedagógica, Assistência Estudantil e CLAI.
        </p>
      </SecaoSanfona>

      <SecaoSanfona titulo="3. Conhecimentos, Habilidades, Capacidades, Interesses e Necessidades">
        <div className="pei-view-grid">
          <CampoExibicao
            label="Conhecimentos, habilidades, capacidades, interesses e necessidades"
            valor={conhecimentosHabilidades}
            largo
          />
        </div>

        <p className="pei-view-note">
          Preenchido pela Equipe Pedagógica e CLAI.
        </p>
      </SecaoSanfona>

      <SecaoSanfona titulo="4. Dificuldades apresentadas">
        <div className="pei-view-grid">
          <CampoExibicao
            label="Descrição das dificuldades"
            valor={dados.dificuldadesApresentadas}
            largo
          />
        </div>

        <p className="pei-view-note">
          Preenchido pela Equipe Pedagógica e CLAI.
        </p>
      </SecaoSanfona>

      <SecaoSanfona titulo="5. Propostas de Adaptações Curriculares">
        <div className="pei-view-grid">
          <CampoExibicao
            label="Propostas de adaptações curriculares"
            valor={propostasAdaptacoes}
            largo
          />
        </div>

        <div className="pei-view-document-note">
          <strong>Planos de Ensino Adaptados (PEA)</strong>
          <p>
            Devem ser anexados os Planos de Ensino Adaptados dos componentes
            curriculares que necessitaram de alguma adaptação curricular.
          </p>
        </div>

        <p className="pei-view-note">
          Preenchido pela Equipe Pedagógica, CLAI e docentes.
        </p>
      </SecaoSanfona>

      {onEdit && typeof onEdit === "function" && (
        <Can roles={["CLAI_ADMIN", "CLAI_USER"]}>
          <div className="pei-view-rodape">
            <button
              type="button"
              className="pei-view-btn-editar"
              onClick={() => onEdit(dados)}
            >
              <HiOutlinePencilAlt className="action-icon" />
              <span>Editar este PEI</span>
            </button>
          </div>
        </Can>
      )}
    </div>
  );
}
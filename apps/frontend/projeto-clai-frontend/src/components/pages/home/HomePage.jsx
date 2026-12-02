import { lazy, Suspense } from "react";
import { Link } from "react-router-dom";
import {
  HiArrowRight,
  HiOutlineAcademicCap,
  HiOutlineUsers,
  HiOutlineClipboardList,
  HiOutlineUserGroup,
  HiOutlineDocumentAdd,
} from "react-icons/hi";
import { useAuth } from "../../../hooks/useAuth";
import "./HomePage.css";

const BonsaiScene = lazy(() => import("./BonsaiScene"));

const ALL_ROLES = ["CLAI_ADMIN", "CLAI_USER", "PROFESSOR", "USER_GERAL"];

const QUICK_LINKS = [
  {
    title: "Alunos",
    description: "Acesse cadastros e acompanhe os percursos dos estudantes.",
    to: "/alunos",
    Icon: HiOutlineUsers,
    only_roles: ALL_ROLES,
  },
  {
    title: "Planejamento",
    description: "Organize os acompanhamentos e ações de apoio.",
    to: "/planejamento/alunos",
    Icon: HiOutlineClipboardList,
    only_roles: ALL_ROLES,
  },
  {
    title: "Abrir Estudo de Caso",
    description: "Começe cadastrando um novo Estudo de Caso no sistema",
    to: "planejamento/estudos-de-caso/novo",
    Icon: HiOutlineDocumentAdd,
    only_roles: ["CLAI_ADMIN", "CLAI_USER"],
  },
  {
    title: "Gerenciar Acessos",
    description: "Gerencie os acessos dos usuários ao sistema.",
    to: "/usuarios",
    Icon: HiOutlineUserGroup,
    only_roles: ["CLAI_ADMIN"],
  },
  {
    title: "Gerenciar Dados Acadêmicos",
    description: "Gerencie os dados acadêmicos dos usuários.",
    to: "/dados-academicos/cursos",
    Icon: HiOutlineAcademicCap,
    only_roles: ["CLAI_ADMIN"],
  },
];

function BonsaiLoadingPlaceholder() {
  return (
    <div className="home-bonsai-loading" aria-hidden="true">
      <span className="home-bonsai-loading-mark">CLAI</span>
    </div>
  );
}

function Dashboard() {
  const { hasRole } = useAuth();
  const visibleQuickLinks = QUICK_LINKS.filter(({ only_roles }) =>
    Array.isArray(only_roles) && hasRole(only_roles)
  );

  return (
    <div className="home-page">
      <section className="home-hero" aria-labelledby="home-title">
        <div className="home-hero-copy">
          <p className="home-eyebrow">CLAI · Centro de apoio estudantil</p>
          <h1 id="home-title">
            Cada percurso merece cuidado e acompanhamento.
          </h1>
          <p className="home-intro">
            Encontre em um só lugar as ferramentas para apoiar o percurso
            acadêmico de cada estudante.
          </p>
          <Link className="home-primary-link" to="/alunos">
            Acessar alunos
            <HiArrowRight aria-hidden="true" />
          </Link>
        </div>

        <div className="home-hero-visual">
          <Suspense fallback={<BonsaiLoadingPlaceholder />}>
            <BonsaiScene />
          </Suspense>
        </div>
      </section>

      <section className="home-shortcuts" aria-labelledby="home-shortcuts-title">
        <div className="home-section-heading">
          <div>
            <p className="home-eyebrow">Continue por aqui</p>
            <h2 id="home-shortcuts-title">Acesso rápido</h2>
          </div>
          <Link className="home-secondary-link" to="/alunos/novo">
            Cadastrar aluno
            <HiArrowRight aria-hidden="true" />
          </Link>
        </div>

        <div className="home-link-grid">
          {visibleQuickLinks.map(({ title, description, to, Icon }, index) => (
            <Link className="home-link-card" key={`${to}-${index}`} to={to}>
              <span className="home-link-icon" aria-hidden="true">
                <Icon />
              </span>
              <span className="home-link-content">
                <span className="home-link-title">{title}</span>
                <span className="home-link-description">{description}</span>
              </span>
              <HiArrowRight
                className="home-link-arrow"
                aria-hidden="true"
              />
            </Link>
          ))}
        </div>
      </section>
    </div>
  );
}

/* ─── COMPONENTE PRINCIPAL ─── */
function HomePage() {
  return <Dashboard />;
}

export default HomePage;

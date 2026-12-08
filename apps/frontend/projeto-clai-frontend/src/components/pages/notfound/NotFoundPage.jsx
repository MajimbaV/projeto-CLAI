import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  HiArrowLeft,
  HiArrowRight,
  HiOutlineExclamationCircle,
} from "react-icons/hi";
import { useAuth } from "../../../hooks/useAuth";
import IFPBLogo from "../../../assets/IFPBlogo.png";
import "./NotFoundPage.css";

function NotFoundPage() {
  const { isAuthenticated, isInitializing } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();

  const isGuest = !isInitializing && !isAuthenticated;
  const primaryDestination = isGuest ? "/login" : "/";
  const primaryLabel = isGuest ? "Ir para o login" : "Voltar para o início";

  function handleGoBack() {
    if (window.history.length > 1) {
      navigate(-1);
      return;
    }

    navigate(primaryDestination, { replace: true });
  }

  return (
    <main className="not-found-page">
      <section className="not-found-card" aria-labelledby="not-found-title">
        <div className="not-found-brand-panel">
          <img
            className="not-found-institution-logo"
            src={IFPBLogo}
            alt="Instituto Federal da Paraíba"
          />
          <div className="not-found-brand-copy">
            <p className="not-found-brand-name">CLAI</p>
            <h2>Planejamento e acompanhamento inclusivo.</h2>
            <p>
              Um espaço para apoiar o percurso acadêmico e o desenvolvimento dos
              estudantes.
            </p>
          </div>
          <p className="not-found-brand-footer">Instituto Federal da Paraíba</p>
        </div>

        <div className="not-found-content">
          <div className="not-found-body">
            <div className="not-found-status-row">
              <span className="not-found-icon" aria-hidden="true">
                <HiOutlineExclamationCircle />
              </span>
              <p className="not-found-eyebrow">Erro 404</p>
            </div>

            <p className="not-found-code" aria-hidden="true">
              404
            </p>

            <div className="not-found-heading">
              <h1 id="not-found-title">Página não encontrada</h1>
              <p className="not-found-description">
                O endereço que você tentou acessar não existe ou pode ter sido
                movido. Verifique o caminho informado ou retorne para uma página
                disponível do sistema.
              </p>
            </div>

            <div className="not-found-path-box" aria-label="Endereço acessado">
              <span className="not-found-path-label">Rota acessada</span>
              <code className="not-found-path-value">{location.pathname}</code>
            </div>

            <div className="not-found-actions">
              <Link className="not-found-primary-btn" to={primaryDestination}>
                {primaryLabel}
                <HiArrowRight aria-hidden="true" />
              </Link>

              <button
                type="button"
                className="not-found-secondary-btn"
                onClick={handleGoBack}
              >
                <HiArrowLeft aria-hidden="true" />
                Voltar
              </button>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}

export default NotFoundPage;

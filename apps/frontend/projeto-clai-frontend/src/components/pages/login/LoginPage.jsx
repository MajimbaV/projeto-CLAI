import { useState } from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "../../../hooks/useAuth";
import IFPBLogo from "../../../assets/IFPBlogo.png";
import LoginForm from "./LoginForm";
import "./LoginPage.css";

const SAFE_UNEXPECTED_ERROR =
  "Não foi possível realizar o acesso agora. Tente novamente mais tarde.";

function LoginPage({ onAuthenticate, messages = {} }) {
  const { login, isAuthenticated, isInitializing } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isPending, setIsPending] = useState(false);
  const [feedback, setFeedback] = useState(null);

  
  if (!isInitializing && isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  async function handleSubmit(credentials) {
    if (isPending) {
      return;
    }

    const authenticateFn =
      typeof onAuthenticate === "function" ? onAuthenticate : login;

    setIsPending(true);
    setFeedback(null);

    try {
      await authenticateFn(credentials);
      setPassword("");
      setFeedback({
        type: "successMessage",
        message: messages.successMessage || "Login realizado com sucesso.",
      });
    } catch (error) {
      setFeedback({
        type: "unexpectedError",
        message:
          error?.message || messages.unexpectedError || SAFE_UNEXPECTED_ERROR,
      });
    } finally {
      setIsPending(false);
    }
  }

  const formMessages = feedback
    ? { [feedback.type]: feedback.message }
    : messages;

  return (
    <main className="login-page">
      <section className="login-card" aria-label="Acesso ao CLAI">
        <div className="login-brand-panel">
          <img
            className="login-institution-logo"
            src={IFPBLogo}
            alt="Instituto Federal da Paraíba"
          />
          <div className="login-brand-copy">
            <p className="login-brand-name">CLAI</p>
            <h2>Planejamento e acompanhamento inclusivo.</h2>
            <p>
              Um espaço para apoiar o percurso acadêmico e o desenvolvimento
              dos estudantes.
            </p>
          </div>
          <p className="login-brand-footer">
            Instituto Federal da Paraíba
          </p>
        </div>

        <div className="login-content">
          <LoginForm
            email={email}
            password={password}
            onEmailChange={(event) => setEmail(event.target.value)}
            onPasswordChange={(event) => setPassword(event.target.value)}
            onSubmit={handleSubmit}
            isPending={isPending}
            messages={formMessages}
          />
        </div>
      </section>
    </main>
  );
}

export default LoginPage;
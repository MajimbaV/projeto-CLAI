import { useState } from "react";
import IFPBLogo from "../../../assets/IFPBlogo.png";
import LoginForm from "./LoginForm";
import "./LoginPage.css";

const SAFE_UNEXPECTED_ERROR =
  "Não foi possível realizar o acesso agora. Tente novamente mais tarde.";

function LoginPage({ onAuthenticate, messages = {} }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isPending, setIsPending] = useState(false);
  const [feedback, setFeedback] = useState(null);

  async function handleSubmit(credentials) {
    if (isPending) {
      return;
    }

    if (typeof onAuthenticate !== "function") {
      setFeedback({
        type: "unexpectedError",
        message: "A autenticação ainda não está disponível.",
      });
      return;
    }

    setIsPending(true);
    setFeedback(null);

    try {
      await onAuthenticate(credentials);
      setFeedback({
        type: "successMessage",
        message: messages.successMessage || "Login realizado com sucesso.",
      });
    } catch (error) {
      const isAuthenticationError = error?.response?.status === 401;
      setFeedback({
        type: isAuthenticationError ? "authenticationError" : "unexpectedError",
        message: isAuthenticationError
          ? "E-mail ou senha inválidos."
          : messages.unexpectedError || SAFE_UNEXPECTED_ERROR,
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

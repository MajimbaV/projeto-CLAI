const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function validateLoginCredentials({ email = "", password = "" }) {
  const errors = {};
  const normalizedEmail = email.trim();

  if (!normalizedEmail) {
    errors.email = "O e-mail é obrigatório.";
  } else if (!EMAIL_PATTERN.test(normalizedEmail)) {
    errors.email = "Informe um endereço de e-mail válido.";
  }

  if (!password) {
    errors.password = "A senha é obrigatória.";
  }

  return errors;
}

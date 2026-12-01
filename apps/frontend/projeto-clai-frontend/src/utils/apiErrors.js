export function getHttpStatus(error) {
  return error?.response?.status ?? error?.status ?? null;
}

export function getInvalidFields(error) {
  return error?.response?.data?.invalidFields ?? {};
}

export function getApiErrorMessage(
  error,
  {
    fallback = "Ocorreu um erro inesperado. Tente novamente.",
    notFoundMessage = "Curso não encontrado.",
  } = {},
) {
  const status = getHttpStatus(error);
  const data = error?.response?.data;

  if (!error?.response) {
    return "Não foi possível conectar ao servidor. Verifique sua conexão e tente novamente.";
  }

  switch (status) {
    case 400:
      return data?.detail || "Os dados informados são inválidos.";
    case 401:
      return data?.detail || "Sua sessão expirou. Faça login novamente.";
    case 403:
      return (
        data?.detail ||
        "Você não possui permissão para realizar essa operação."
      );
    case 404:
      return notFoundMessage;
    case 409:
      return data?.detail || "Já existe um registro com os dados informados.";
    default:
      if (status >= 500) {
        return (
          data?.detail ||
          "O servidor encontrou um erro ao processar a solicitação. Tente novamente."
        );
      }

      return data?.detail || data?.message || error?.message || fallback;
  }
}

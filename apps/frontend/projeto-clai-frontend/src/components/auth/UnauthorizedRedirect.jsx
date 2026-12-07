import { useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useToast } from "../../hooks/useToast";

const UNAUTHORIZED_MESSAGE =
  "Você não possui permissão para acessar essa página";

export function UnauthorizedRedirect() {
  const navigate = useNavigate();
  const { error } = useToast();
  const hasRedirectedRef = useRef(false);

  useEffect(() => {
    if (hasRedirectedRef.current) {
      return;
    }

    hasRedirectedRef.current = true;
    error(UNAUTHORIZED_MESSAGE);

    if (window.history.state?.idx > 0) {
      navigate(-1);
    } else {
      navigate("/", { replace: true });
    }
  }, [error, navigate]);

  return null;
}

export default UnauthorizedRedirect;

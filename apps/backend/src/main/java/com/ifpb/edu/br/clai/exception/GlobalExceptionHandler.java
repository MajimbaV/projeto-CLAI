package com.ifpb.edu.br.clai.exception;

import jakarta.validation.ConstraintViolation;
import jakarta.validation.ConstraintViolationException;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.ProblemDetail;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authorization.AuthorizationDeniedException;
import org.springframework.security.core.AuthenticationException;
import org.springframework.web.HttpRequestMethodNotSupportedException;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.method.annotation.MethodArgumentTypeMismatchException;
import org.springframework.web.servlet.NoHandlerFoundException;
import org.springframework.web.servlet.resource.NoResourceFoundException;
import tools.jackson.core.JacksonException;
import tools.jackson.databind.exc.InvalidFormatException;

import java.net.URI;
import java.time.Instant;
import java.time.LocalDate;
import java.util.HashMap;
import java.util.List;
import java.util.Map;
import java.util.UUID;

@RestControllerAdvice
public class GlobalExceptionHandler {

    @ExceptionHandler(ResourceNotFoundException.class)
    public ProblemDetail handleResourceNotFound(ResourceNotFoundException ex, HttpServletRequest request) {
        ProblemDetail problemDetail = ProblemDetail.forStatusAndDetail(HttpStatus.NOT_FOUND, ex.getMessage());
        problemDetail.setTitle("Recurso não encontrado");
        problemDetail.setType(URI.create("https://api.clai.ifpb.edu.br/errors/not-found"));
        problemDetail.setProperty("timestamp", Instant.now());
        problemDetail.setInstance(URI.create(request.getRequestURI()));
        return problemDetail;
    }

    @ExceptionHandler({NoResourceFoundException.class, NoHandlerFoundException.class})
    public ProblemDetail handleRouteNotFound(HttpServletRequest request) {
        ProblemDetail problemDetail = ProblemDetail.forStatusAndDetail(
                HttpStatus.NOT_FOUND, "A rota solicitada não foi encontrada."
        );
        problemDetail.setTitle("Rota não encontrada");
        problemDetail.setType(URI.create("https://api.clai.ifpb.edu.br/errors/route-not-found"));
        problemDetail.setProperty("timestamp", Instant.now());
        problemDetail.setInstance(URI.create(request.getRequestURI()));
        return problemDetail;
    }

    @ExceptionHandler(HttpRequestMethodNotSupportedException.class)
    public ResponseEntity<ProblemDetail> handleMethodNotSupported(
            HttpRequestMethodNotSupportedException ex, HttpServletRequest request
    ) {
        ProblemDetail problemDetail = ProblemDetail.forStatusAndDetail(
                HttpStatus.METHOD_NOT_ALLOWED, "O método HTTP não é permitido para esta rota."
        );
        problemDetail.setTitle("Método não permitido");
        problemDetail.setType(URI.create("https://api.clai.ifpb.edu.br/errors/method-not-allowed"));
        problemDetail.setProperty("timestamp", Instant.now());
        problemDetail.setInstance(URI.create(request.getRequestURI()));

        HttpHeaders headers = new HttpHeaders();
        if (ex.getSupportedHttpMethods() != null) {
            headers.setAllow(ex.getSupportedHttpMethods());
        }
        return ResponseEntity.status(HttpStatus.METHOD_NOT_ALLOWED).headers(headers).body(problemDetail);
    }

    @ExceptionHandler(BusinessRuleException.class)
    public ProblemDetail handleBusinessRule(BusinessRuleException ex, HttpServletRequest request) {
        ProblemDetail problemDetail = ProblemDetail.forStatusAndDetail(HttpStatus.UNPROCESSABLE_ENTITY, ex.getMessage());
        problemDetail.setTitle("Violação de regra de negócio");
        problemDetail.setType(URI.create("https://api.clai.ifpb.edu.br/errors/business-rule"));
        problemDetail.setProperty("timestamp", Instant.now());
        problemDetail.setInstance(URI.create(request.getRequestURI()));
        return problemDetail;
    }

    @ExceptionHandler(MethodArgumentNotValidException.class)
    public ProblemDetail handleValidation(MethodArgumentNotValidException ex, HttpServletRequest request) {
        ProblemDetail problemDetail = ProblemDetail.forStatusAndDetail(HttpStatus.BAD_REQUEST, "Falha na validação dos campos.");
        problemDetail.setTitle("Dados inválidos");
        problemDetail.setType(URI.create("https://api.clai.ifpb.edu.br/errors/invalid-data"));

        Map<String, String> errors = new HashMap<>();
        ex.getBindingResult().getFieldErrors().forEach(error ->
                errors.put(error.getField(), error.getDefaultMessage())
        );

        problemDetail.setProperty("invalidFields", errors);
        problemDetail.setProperty("timestamp", Instant.now());
        problemDetail.setInstance(URI.create(request.getRequestURI()));
        return problemDetail;
    }

    @ExceptionHandler(FieldValidationException.class)
    public ProblemDetail handleFieldValidation(FieldValidationException ex, HttpServletRequest request) {
        ProblemDetail problemDetail = ProblemDetail.forStatusAndDetail(HttpStatus.BAD_REQUEST, "Falha na validação dos campos condicionais.");
        problemDetail.setTitle("Dados inválidos");
        problemDetail.setType(URI.create("https://api.clai.ifpb.edu.br/errors/invalid-data"));
        problemDetail.setProperty("invalidFields", ex.getInvalidFields());
        problemDetail.setProperty("timestamp", Instant.now());
        problemDetail.setInstance(URI.create(request.getRequestURI()));
        return problemDetail;
    }

    @ExceptionHandler(ConstraintViolationException.class)
    public ProblemDetail handleConstraintViolation(ConstraintViolationException ex, HttpServletRequest request) {
        ProblemDetail problemDetail = ProblemDetail.forStatusAndDetail(HttpStatus.BAD_REQUEST, "Falha na validação dos parâmetros de consulta.");
        problemDetail.setTitle("Parâmetros inválidos");
        problemDetail.setType(URI.create("https://api.clai.ifpb.edu.br/errors/invalid-parameters"));

        Map<String, String> errors = new HashMap<>();
        for (ConstraintViolation<?> violation : ex.getConstraintViolations()) {
            String propertyPath = violation.getPropertyPath().toString();
            String paramName = propertyPath.contains(".") ? propertyPath.substring(propertyPath.lastIndexOf('.') + 1) : propertyPath;
            errors.put(paramName, violation.getMessage());
        }

        problemDetail.setProperty("invalidFields", errors);
        problemDetail.setProperty("timestamp", Instant.now());
        problemDetail.setInstance(URI.create(request.getRequestURI()));
        return problemDetail;
    }

    @ExceptionHandler(MethodArgumentTypeMismatchException.class)
    public ProblemDetail handleMethodArgumentTypeMismatch(MethodArgumentTypeMismatchException ex, HttpServletRequest request) {
        String paramName = ex.getName();
        String expectedType = ex.getRequiredType() != null ? ex.getRequiredType().getSimpleName() : "tipo esperado";
        String message = String.format("O parâmetro '%s' recebeu o valor '%s', que é inválido para o tipo %s.",
                paramName, ex.getValue(), expectedType);

        ProblemDetail problemDetail = ProblemDetail.forStatusAndDetail(HttpStatus.BAD_REQUEST, message);
        problemDetail.setTitle("Parâmetro com tipo inválido");
        problemDetail.setType(URI.create("https://api.clai.ifpb.edu.br/errors/type-mismatch"));
        problemDetail.setProperty("invalidFields", Map.of(paramName, message));
        problemDetail.setProperty("timestamp", Instant.now());
        problemDetail.setInstance(URI.create(request.getRequestURI()));
        return problemDetail;
    }

    @ExceptionHandler(HttpMessageNotReadableException.class)
    public ProblemDetail handleHttpMessageNotReadable(HttpMessageNotReadableException ex, HttpServletRequest request) {
        InvalidFormatException invalidFormat = findInvalidFormatException(ex);
        if (invalidFormat != null && invalidFormat.getTargetType() == UUID.class) {
            String field = formatFieldPath(invalidFormat.getPath());
            String fieldName = field.isBlank() ? "identificacao.alunoId" : field;
            ProblemDetail problemDetail = invalidPayloadProblem(
                    "O campo " + fieldName + " deve conter um UUID válido.", request
            );
            problemDetail.setProperty("invalidFields", Map.of(fieldName, "Informe um UUID válido."));
            return problemDetail;
        }

        if (invalidFormat != null && invalidFormat.getTargetType() == LocalDate.class) {
            String field = formatFieldPath(invalidFormat.getPath());
            String detail = field.isBlank()
                    ? "Data inválida. Use o formato AAAA-MM-DD."
                    : "O campo " + field + " deve conter uma data válida no formato AAAA-MM-DD.";
            ProblemDetail problemDetail = invalidPayloadProblem(detail, request);
            if (!field.isBlank()) {
                problemDetail.setProperty("invalidFields", Map.of(field, "Use uma data válida no formato AAAA-MM-DD."));
            }
            return problemDetail;
        }

        return invalidPayloadProblem("Formato do JSON ou valor de algum campo inválido.", request);
    }

    @ExceptionHandler(AuthenticationException.class)
    public ProblemDetail handleAuthenticationException(AuthenticationException ex, HttpServletRequest request){
        String detail = (ex instanceof BadCredentialsException && "Bad credentials".equals(ex.getMessage()))
                ? "Usuário ou Senha Inválidos"
                : ex.getMessage();

        ProblemDetail problemDetail = ProblemDetail.forStatusAndDetail(HttpStatus.UNAUTHORIZED, detail);
        problemDetail.setTitle("Erro de Autenticação");
        problemDetail.setType(URI.create("https://api.clai.ifpb.edu.br/errors/authentication"));
        problemDetail.setProperty("timestamp", Instant.now());
        problemDetail.setInstance(URI.create(request.getRequestURI()));

        return problemDetail;
    }

    @ExceptionHandler(AuthorizationDeniedException.class)
    public ProblemDetail handleAuthorizationDeniedException(AuthorizationDeniedException ex, HttpServletRequest request){

        ProblemDetail problemDetail = ProblemDetail.forStatusAndDetail(HttpStatus.FORBIDDEN, "Você não possui permissão para realizar essa operação");
        problemDetail.setTitle("Erro de Autorização");
        problemDetail.setType(URI.create("https://api.clai.ifpb.edu.br/errors/authorization"));
        problemDetail.setProperty("timestamp", Instant.now());
        problemDetail.setInstance(URI.create(request.getRequestURI()));

        return problemDetail;
    }

    private InvalidFormatException findInvalidFormatException(Throwable exception) {
        Throwable cause = exception;
        while (cause != null) {
            if (cause instanceof InvalidFormatException invalidFormat) {
                return invalidFormat;
            }
            cause = cause.getCause();
        }
        return null;
    }

    private String formatFieldPath(List<JacksonException.Reference> path) {
        StringBuilder fieldPath = new StringBuilder();
        for (JacksonException.Reference reference : path) {
            if (reference.getPropertyName() != null) {
                if (!fieldPath.isEmpty()) {
                    fieldPath.append('.');
                }
                fieldPath.append(reference.getPropertyName());
            } else if (reference.getIndex() >= 0) {
                fieldPath.append('[').append(reference.getIndex()).append(']');
            }
        }
        return fieldPath.toString();
    }

    private ProblemDetail invalidPayloadProblem(String detail, HttpServletRequest request) {
        ProblemDetail problemDetail = ProblemDetail.forStatusAndDetail(HttpStatus.BAD_REQUEST, detail);
        problemDetail.setTitle("Erro de Formato / Sintaxe");
        problemDetail.setType(URI.create("https://api.clai.ifpb.edu.br/errors/bad-request"));
        problemDetail.setProperty("timestamp", Instant.now());
        problemDetail.setInstance(URI.create(request.getRequestURI()));
        return problemDetail;
    }

    @ExceptionHandler(org.springframework.dao.DataIntegrityViolationException.class)
    public ProblemDetail handleDataIntegrityViolation(org.springframework.dao.DataIntegrityViolationException ex, HttpServletRequest request) {
        String msg = ex.getMessage();
        boolean isMensagemTecnicaHibernate = msg != null && msg.contains("could not execute statement");

        String detail = (msg != null && !msg.isBlank() && !isMensagemTecnicaHibernate)
                ? msg
                : "A operação não pôde ser concluída devido a um conflito de dados.";

        ProblemDetail problemDetail = ProblemDetail.forStatusAndDetail(HttpStatus.CONFLICT, detail);
        problemDetail.setTitle("Conflito de Integridade de Dados");
        problemDetail.setType(URI.create("https://api.clai.ifpb.edu.br/errors/data-conflict"));
        problemDetail.setProperty("timestamp", Instant.now());
        problemDetail.setInstance(URI.create(request.getRequestURI()));
        return problemDetail;
    }

    @ExceptionHandler(Exception.class)
    public ProblemDetail handleAllUncaughtException(Exception ex, HttpServletRequest request) {
        ProblemDetail problemDetail = ProblemDetail.forStatusAndDetail(HttpStatus.INTERNAL_SERVER_ERROR, "Ocorreu um erro interno inesperado no servidor.");
        problemDetail.setTitle("Erro Interno do Servidor");
        problemDetail.setType(URI.create("https://api.clai.ifpb.edu.br/errors/internal-server-error"));
        problemDetail.setProperty("timestamp", Instant.now());
        problemDetail.setInstance(URI.create(request.getRequestURI()));

        System.err.println("Erro inesperado: " + ex.getMessage());

        return problemDetail;
    }
}

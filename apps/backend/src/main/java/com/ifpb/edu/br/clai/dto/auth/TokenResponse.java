package com.ifpb.edu.br.clai.dto.auth;

public record TokenResponse(String accessToken, long expiresIn) {
}

package com.ifpb.edu.br.clai.dto.auth;

public record TokenResponseDto(String accessToken, long expiresIn) {
}

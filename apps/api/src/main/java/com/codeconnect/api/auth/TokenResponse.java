package com.codeconnect.api.auth;

public record TokenResponse(String accessToken, String tokenType, long expiresIn) {
}
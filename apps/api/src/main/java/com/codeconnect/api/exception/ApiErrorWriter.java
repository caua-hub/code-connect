package com.codeconnect.api.exception;

import java.io.IOException;

import jakarta.servlet.http.HttpServletResponse;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;

public final class ApiErrorWriter {

	private ApiErrorWriter() {
	}

	public static void writeUnauthorized(HttpServletResponse response) throws IOException {
		response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
		response.setContentType(MediaType.APPLICATION_PROBLEM_JSON_VALUE);
		response.setHeader(HttpHeaders.WWW_AUTHENTICATE, "Bearer");
		response.getWriter().write("""
			{"type":"about:blank","title":"Unauthorized","status":401,"detail":"A valid bearer token is required."}
			""");
	}
}
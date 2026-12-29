package com.codeconnect.api.auth;

import java.io.IOException;
import java.util.List;

import com.codeconnect.api.exception.ApiErrorWriter;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.http.HttpHeaders;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.security.oauth2.jwt.JwtException;
import org.springframework.web.filter.OncePerRequestFilter;

public class JwtAuthenticationFilter extends OncePerRequestFilter {

	private final JwtDecoder jwtDecoder;

	public JwtAuthenticationFilter(JwtDecoder jwtDecoder) {
		this.jwtDecoder = jwtDecoder;
	}

	@Override
	protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain filterChain)
			throws ServletException, IOException {
		String authorizationHeader = request.getHeader(HttpHeaders.AUTHORIZATION);
		if (authorizationHeader != null && authorizationHeader.regionMatches(true, 0, "Bearer ", 0, 7)) {
			String token = authorizationHeader.substring(7).trim();
			try {
				Jwt jwt = jwtDecoder.decode(token);
				SecurityContextHolder.getContext().setAuthentication(
					new UsernamePasswordAuthenticationToken(jwt, null, List.of()));
			}
			catch (JwtException | IllegalArgumentException exception) {
				SecurityContextHolder.clearContext();
				ApiErrorWriter.writeUnauthorized(response);
				return;
			}
		}

		filterChain.doFilter(request, response);
	}
}
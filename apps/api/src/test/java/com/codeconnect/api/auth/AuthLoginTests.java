package com.codeconnect.api.auth;

import java.util.UUID;

import com.jayway.jsonpath.JsonPath;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.MediaType;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.security.oauth2.jwt.JwtDecoder;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.transaction.annotation.Transactional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@Transactional
class AuthLoginTests {

	@Autowired
	private MockMvc mockMvc;

	@Autowired
	private JwtDecoder jwtDecoder;

	@Test
	void issuesDecodableBearerTokenForValidCredentials() throws Exception {
		String email = "login-" + UUID.randomUUID() + "@example.com";
		MvcResult registration = registerUser(email);
		String userId = JsonPath.read(registration.getResponse().getContentAsString(), "$.id");

		MvcResult login = mockMvc.perform(post("/api/auth/login")
				.contentType(MediaType.APPLICATION_JSON)
				.content(loginRequest(email, "StrongPass123")))
			.andExpect(status().isOk())
			.andExpect(jsonPath("$.tokenType").value("Bearer"))
			.andExpect(jsonPath("$.expiresIn").value(3600))
			.andReturn();

		String token = JsonPath.read(login.getResponse().getContentAsString(), "$.accessToken");
		Jwt decodedToken = jwtDecoder.decode(token);
		assertEquals(userId, decodedToken.getSubject());
		assertNotNull(decodedToken.getIssuedAt());
		assertNotNull(decodedToken.getExpiresAt());
	}

	@Test
	void rejectsIncorrectPassword() throws Exception {
		String email = "wrong-password-" + UUID.randomUUID() + "@example.com";
		registerUser(email);

		mockMvc.perform(post("/api/auth/login")
				.contentType(MediaType.APPLICATION_JSON)
				.content(loginRequest(email, "IncorrectPass123")))
			.andExpect(status().isUnauthorized());
	}

	@Test
	void rejectsUnknownEmail() throws Exception {
		mockMvc.perform(post("/api/auth/login")
				.contentType(MediaType.APPLICATION_JSON)
				.content(loginRequest("missing-" + UUID.randomUUID() + "@example.com", "StrongPass123")))
			.andExpect(status().isUnauthorized());
	}

	private MvcResult registerUser(String email) throws Exception {
		return mockMvc.perform(post("/api/users")
				.contentType(MediaType.APPLICATION_JSON)
				.content("""
					{"name":"Morgan","email":"%s","password":"StrongPass123"}
					""".formatted(email)))
			.andExpect(status().isCreated())
			.andReturn();
	}

	private String loginRequest(String email, String password) {
		return """
			{"email":"%s","password":"%s"}
			""".formatted(email, password);
	}
}
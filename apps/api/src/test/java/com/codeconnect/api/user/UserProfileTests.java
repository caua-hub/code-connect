package com.codeconnect.api.user;

import java.time.Instant;
import java.util.UUID;

import com.codeconnect.api.auth.JwtConfigConstants;
import com.jayway.jsonpath.JsonPath;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.JwtClaimsSet;
import org.springframework.security.oauth2.jwt.JwtEncoder;
import org.springframework.security.oauth2.jwt.JwtEncoderParameters;
import org.springframework.security.oauth2.jwt.JwsHeader;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.transaction.annotation.Transactional;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@Transactional
class UserProfileTests {

	@Autowired
	private MockMvc mockMvc;

	@Autowired
	private JwtEncoder jwtEncoder;

	@Test
	void returnsAuthenticatedUserWithoutSecretFields() throws Exception {
		AuthenticatedUser user = registerAndLogin();

		mockMvc.perform(get("/api/users/me").header(HttpHeaders.AUTHORIZATION, "Bearer " + user.token()))
			.andExpect(status().isOk())
			.andExpect(jsonPath("$.id").value(user.id()))
			.andExpect(jsonPath("$.name").value("Morgan"))
			.andExpect(jsonPath("$.email").value(user.email()))
			.andExpect(jsonPath("$.password").doesNotExist())
			.andExpect(jsonPath("$.passwordHash").doesNotExist());
	}

	@Test
	void rejectsProfileRequestWithoutBearerToken() throws Exception {
		mockMvc.perform(get("/api/users/me"))
			.andExpect(status().isUnauthorized());
	}

	@Test
	void rejectsMalformedBearerToken() throws Exception {
		mockMvc.perform(get("/api/users/me").header(HttpHeaders.AUTHORIZATION, "Bearer not-a-jwt"))
			.andExpect(status().isUnauthorized());
	}

	@Test
	void rejectsBearerTokenWithInvalidSignature() throws Exception {
		String validToken = registerAndLogin().token();
		String[] tokenParts = validToken.split("\\.");
		String invalidSignature = (tokenParts[2].charAt(0) == 'A' ? "B" : "A") + tokenParts[2].substring(1);
		String invalidToken = tokenParts[0] + "." + tokenParts[1] + "." + invalidSignature;

		mockMvc.perform(get("/api/users/me").header(HttpHeaders.AUTHORIZATION, "Bearer " + invalidToken))
			.andExpect(status().isUnauthorized());
	}

	@Test
	void rejectsExpiredBearerToken() throws Exception {
		String token = createExpiredToken();

		mockMvc.perform(get("/api/users/me").header(HttpHeaders.AUTHORIZATION, "Bearer " + token))
			.andExpect(status().isUnauthorized());
	}

	@Test
	void openApiDocumentsProfileSecurityAndResponses() throws Exception {
		mockMvc.perform(get("/v3/api-docs"))
			.andExpect(status().isOk())
			.andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_JSON))
			.andExpect(jsonPath("$.components.securitySchemes.bearerAuth.type").value("http"))
			.andExpect(jsonPath("$.components.securitySchemes.bearerAuth.scheme").value("bearer"))
			.andExpect(jsonPath("$.paths['/api/users/me'].get.responses['401']").exists())
			.andExpect(jsonPath("$.paths['/api/users/me'].get.security[0].bearerAuth").exists());
	}

	private AuthenticatedUser registerAndLogin() throws Exception {
		String email = "profile-" + UUID.randomUUID() + "@example.com";
		MvcResult registration = mockMvc.perform(post("/api/users")
				.contentType(MediaType.APPLICATION_JSON)
				.content("""
					{"name":"Morgan","email":"%s","password":"StrongPass123"}
					""".formatted(email)))
			.andExpect(status().isCreated())
			.andReturn();
		String userId = JsonPath.read(registration.getResponse().getContentAsString(), "$.id");

		MvcResult login = mockMvc.perform(post("/api/auth/login")
				.contentType(MediaType.APPLICATION_JSON)
				.content("""
					{"email":"%s","password":"StrongPass123"}
					""".formatted(email)))
			.andExpect(status().isOk())
			.andReturn();
		String token = JsonPath.read(login.getResponse().getContentAsString(), "$.accessToken");
		return new AuthenticatedUser(userId, email, token);
	}

	private String createExpiredToken() {
		Instant now = Instant.now();
		JwtClaimsSet claims = JwtClaimsSet.builder()
			.issuer(JwtConfigConstants.ISSUER)
			.issuedAt(now.minusSeconds(7200))
			.expiresAt(now.minusSeconds(3600))
			.subject("expired-user")
			.build();
		JwsHeader header = JwsHeader.with(MacAlgorithm.HS256).build();
		return jwtEncoder.encode(JwtEncoderParameters.from(header, claims)).getTokenValue();
	}

	private record AuthenticatedUser(String id, String email, String token) {
	}
}
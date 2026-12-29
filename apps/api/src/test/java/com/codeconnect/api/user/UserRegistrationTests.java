package com.codeconnect.api.user;

import java.util.Locale;
import java.util.UUID;

import com.jayway.jsonpath.JsonPath;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.MediaType;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertNotEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@Transactional
class UserRegistrationTests {

	@Autowired
	private MockMvc mockMvc;

	@Autowired
	private UserRepository userRepository;

	@Autowired
	private PasswordEncoder passwordEncoder;

	@Test
	void registersUserWithoutReturningPasswordOrHash() throws Exception {
		String email = "register-" + UUID.randomUUID() + "@example.com";

		var registration = mockMvc.perform(post("/api/users")
				.contentType(MediaType.APPLICATION_JSON)
				.content(userRequest("Morgan", email, "StrongPass123")))
			.andExpect(status().isCreated())
			.andExpect(jsonPath("$.id").isNotEmpty())
			.andExpect(jsonPath("$.name").value("Morgan"))
			.andExpect(jsonPath("$.email").value(email))
			.andExpect(jsonPath("$.password").doesNotExist())
			.andExpect(jsonPath("$.passwordHash").doesNotExist())
			.andReturn();

		String registeredId = JsonPath.read(registration.getResponse().getContentAsString(), "$.id");
		User user = userRepository.findByEmail(email).orElseThrow();
		assertEquals(registeredId, user.id());
		assertEquals(registeredId, userRepository.findById(registeredId).orElseThrow().id());
		assertNotEquals("StrongPass123", user.passwordHash());
		assertTrue(passwordEncoder.matches("StrongPass123", user.passwordHash()));
	}

	@Test
	void rejectsDuplicateEmailWithoutCaseSensitivity() throws Exception {
		String email = "duplicate-" + UUID.randomUUID() + "@example.com";

		mockMvc.perform(post("/api/users")
				.contentType(MediaType.APPLICATION_JSON)
				.content(userRequest("Morgan", email, "StrongPass123")))
			.andExpect(status().isCreated());

		mockMvc.perform(post("/api/users")
				.contentType(MediaType.APPLICATION_JSON)
				.content(userRequest("Another", email.toUpperCase(Locale.ROOT), "StrongPass123")))
			.andExpect(status().isConflict());
	}

	@Test
	void enforcesNormalizedEmailUniquenessInDatabase() {
		String email = "database-duplicate-" + UUID.randomUUID() + "@example.com";
		userRepository.saveAndFlush(new User(UUID.randomUUID().toString(), "Morgan", email, "hash"));

		assertThrows(DataIntegrityViolationException.class, () -> userRepository.saveAndFlush(
			new User(UUID.randomUUID().toString(), "Another", email.toUpperCase(Locale.ROOT), "hash")));
	}

	@Test
	void rejectsInvalidRegistrationFields() throws Exception {
		mockMvc.perform(post("/api/users")
				.contentType(MediaType.APPLICATION_JSON)
				.content(userRequest(" ", "not-an-email", "short")))
			.andExpect(status().isBadRequest());
	}

	private String userRequest(String name, String email, String password) {
		return """
			{"name":"%s","email":"%s","password":"%s"}
			""".formatted(name, email, password);
	}
}
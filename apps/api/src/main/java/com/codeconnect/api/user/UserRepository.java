package com.codeconnect.api.user;

import java.util.Locale;
import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

public interface UserRepository extends JpaRepository<User, String> {

	Optional<User> findByNormalizedEmail(String normalizedEmail);

	default Optional<User> findByEmail(String email) {
		return findByNormalizedEmail(normalizeEmail(email));
	}

	private static String normalizeEmail(String email) {
		return email.toLowerCase(Locale.ROOT);
	}
}
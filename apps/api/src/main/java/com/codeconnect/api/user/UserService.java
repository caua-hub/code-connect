package com.codeconnect.api.user;

import java.util.Optional;
import java.util.UUID;

import com.codeconnect.api.exception.EmailAlreadyExistsException;
import org.hibernate.exception.ConstraintViolationException;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class UserService {

	private final UserRepository userRepository;
	private final PasswordEncoder passwordEncoder;

	public UserService(UserRepository userRepository, PasswordEncoder passwordEncoder) {
		this.userRepository = userRepository;
		this.passwordEncoder = passwordEncoder;
	}

	public User register(CreateUserRequest request) {
		User user = new User(
			UUID.randomUUID().toString(),
			request.name().strip(),
			request.email().strip(),
			passwordEncoder.encode(request.password()));

		if (userRepository.findByEmail(user.email()).isPresent()) {
			throw new EmailAlreadyExistsException();
		}

		try {
			return userRepository.saveAndFlush(user);
		} catch (DataIntegrityViolationException exception) {
			if (isEmailUniquenessViolation(exception)) {
				throw new EmailAlreadyExistsException();
			}
			throw exception;
		}
	}

	public Optional<User> findById(String id) {
		return userRepository.findById(id);
	}

	private boolean isEmailUniquenessViolation(DataIntegrityViolationException exception) {
		for (Throwable cause = exception; cause != null; cause = cause.getCause()) {
			if (cause instanceof ConstraintViolationException violation) {
				return "uk_users_normalized_email".equals(violation.getConstraintName());
			}
		}
		return false;
	}
}
package com.codeconnect.api.auth;

import com.codeconnect.api.exception.InvalidCredentialsException;
import com.codeconnect.api.user.UserRepository;
import com.codeconnect.api.user.User;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class AuthService {

	private final UserRepository userRepository;
	private final PasswordEncoder passwordEncoder;
	private final JwtService jwtService;

	public AuthService(UserRepository userRepository, PasswordEncoder passwordEncoder, JwtService jwtService) {
		this.userRepository = userRepository;
		this.passwordEncoder = passwordEncoder;
		this.jwtService = jwtService;
	}

	public TokenResponse login(LoginRequest request) {
		User user = userRepository.findByEmail(request.email().strip())
			.filter(registeredUser -> passwordEncoder.matches(request.password(), registeredUser.passwordHash()))
			.orElseThrow(InvalidCredentialsException::new);
		return jwtService.issueToken(user);
	}
}
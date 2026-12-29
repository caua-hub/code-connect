package com.codeconnect.api.user;

import com.codeconnect.api.exception.InvalidCredentialsException;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.responses.ApiResponse;
import io.swagger.v3.oas.annotations.responses.ApiResponses;
import io.swagger.v3.oas.annotations.security.SecurityRequirement;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/users")
public class UserController {

	private final UserService userService;

	public UserController(UserService userService) {
		this.userService = userService;
	}

	@PostMapping
	@Operation(summary = "Register a user")
	@ApiResponses({
		@ApiResponse(responseCode = "201", description = "User created"),
		@ApiResponse(responseCode = "400", description = "Invalid registration data"),
		@ApiResponse(responseCode = "409", description = "Email is already registered")
	})
	public ResponseEntity<UserResponse> register(@Valid @RequestBody CreateUserRequest request) {
		User user = userService.register(request);
		return ResponseEntity.status(HttpStatus.CREATED).body(UserResponse.from(user));
	}

	@GetMapping("/me")
	@Operation(summary = "Get the authenticated user's profile", security = @SecurityRequirement(name = "bearerAuth"))
	@ApiResponses({
		@ApiResponse(responseCode = "200", description = "Authenticated user's profile"),
		@ApiResponse(responseCode = "401", description = "Bearer token is missing or invalid")
	})
	public ResponseEntity<UserResponse> me(@AuthenticationPrincipal Jwt jwt) {
		User user = userService.findById(jwt.getSubject()).orElseThrow(InvalidCredentialsException::new);
		return ResponseEntity.ok(UserResponse.from(user));
	}
}
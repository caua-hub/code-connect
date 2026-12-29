package com.codeconnect.api.exception;

import java.util.stream.Collectors;

import com.codeconnect.api.post.InvalidPostQueryException;
import com.codeconnect.api.post.PostNotFoundException;
import org.springframework.http.HttpStatus;
import org.springframework.http.ProblemDetail;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;

@RestControllerAdvice
public class ApiExceptionHandler {

	@ExceptionHandler(MethodArgumentNotValidException.class)
	public ResponseEntity<ProblemDetail> handleValidation(MethodArgumentNotValidException exception) {
		String detail = exception.getBindingResult().getFieldErrors().stream()
			.map(error -> error.getField() + ": " + error.getDefaultMessage())
			.distinct()
			.collect(Collectors.joining("; "));
		return problem(HttpStatus.BAD_REQUEST, "Invalid request", detail);
	}

	@ExceptionHandler(EmailAlreadyExistsException.class)
	public ResponseEntity<ProblemDetail> handleDuplicateEmail(EmailAlreadyExistsException exception) {
		return problem(HttpStatus.CONFLICT, "Conflict", exception.getMessage());
	}

	@ExceptionHandler(InvalidCredentialsException.class)
	public ResponseEntity<ProblemDetail> handleInvalidCredentials(InvalidCredentialsException exception) {
		return problem(HttpStatus.UNAUTHORIZED, "Unauthorized", exception.getMessage());
	}

	@ExceptionHandler(InvalidPostQueryException.class)
	public ResponseEntity<ProblemDetail> handleInvalidPostQuery(InvalidPostQueryException exception) {
		return problem(HttpStatus.BAD_REQUEST, "Invalid request", exception.getMessage());
	}

	@ExceptionHandler(PostNotFoundException.class)
	public ResponseEntity<ProblemDetail> handlePostNotFound(PostNotFoundException exception) {
		return problem(HttpStatus.NOT_FOUND, "Not found", exception.getMessage());
	}

	private ResponseEntity<ProblemDetail> problem(HttpStatus status, String title, String detail) {
		ProblemDetail problem = ProblemDetail.forStatusAndDetail(status, detail);
		problem.setTitle(title);
		return ResponseEntity.status(status).body(problem);
	}
}
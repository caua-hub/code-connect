package com.codeconnect.api.post;

public class InvalidPostQueryException extends RuntimeException {

	public InvalidPostQueryException(String message) {
		super(message);
	}
}
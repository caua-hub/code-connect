package com.codeconnect.api.post;

import com.codeconnect.api.user.User;

public record AuthorResponse(String id, String name) {

	static AuthorResponse from(User user) {
		return new AuthorResponse(user.id(), user.name());
	}
}
package com.codeconnect.api.post;

import java.time.Instant;

public record CommentResponse(String id, String content, Instant createdAt, AuthorResponse author) {

	static CommentResponse from(Comment comment) {
		return new CommentResponse(comment.id(), comment.content(), comment.createdAt(),
			AuthorResponse.from(comment.author()));
	}
}
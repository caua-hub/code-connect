package com.codeconnect.api.post;

import java.time.Instant;
import java.util.List;

public record PostResponse(
	String id,
	String title,
	String summary,
	String content,
	String thumbnailUrl,
	AuthorResponse author,
	List<String> tags,
	Instant createdAt,
	long likesCount,
	long commentsCount,
	boolean likedByCurrentUser,
	List<CommentResponse> comments) {
}
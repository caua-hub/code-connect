package com.codeconnect.api.post;

import java.util.List;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotEmpty;
import jakarta.validation.constraints.Size;

public record CreatePostRequest(
	@NotBlank @Size(max = 160) String title,
	@NotBlank @Size(max = 300) String summary,
	@NotBlank @Size(max = 10000) String content,
	@Size(max = 2048) String thumbnailUrl,
	@NotEmpty @Size(max = 10) List<@NotBlank @Size(max = 50) String> tags) {
}
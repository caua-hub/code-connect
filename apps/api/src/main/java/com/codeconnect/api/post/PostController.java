package com.codeconnect.api.post;

import java.net.URI;
import java.util.List;

import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.oauth2.jwt.Jwt;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/posts")
public class PostController {

	private final PostService postService;

	public PostController(PostService postService) {
		this.postService = postService;
	}

	@GetMapping
	public List<PostResponse> list(
		@RequestParam(required = false) String query,
		@RequestParam(required = false) String tag,
		@RequestParam(defaultValue = "recent") String sort,
		@AuthenticationPrincipal Jwt jwt) {
		return postService.listPosts(query, tag, sort, subject(jwt));
	}

	@GetMapping("/{postId}")
	public PostResponse get(@PathVariable String postId, @AuthenticationPrincipal Jwt jwt) {
		return postService.getPost(postId, subject(jwt));
	}

	@PostMapping
	public ResponseEntity<PostResponse> create(
		@Valid @RequestBody CreatePostRequest request,
		@AuthenticationPrincipal Jwt jwt) {
		PostResponse post = postService.createPost(request, jwt.getSubject());
		return ResponseEntity.created(URI.create("/api/posts/" + post.id())).body(post);
	}

	@PostMapping("/{postId}/likes")
	public PostResponse like(@PathVariable String postId, @AuthenticationPrincipal Jwt jwt) {
		return postService.likePost(postId, jwt.getSubject());
	}

	@DeleteMapping("/{postId}/likes")
	public PostResponse unlike(@PathVariable String postId, @AuthenticationPrincipal Jwt jwt) {
		return postService.unlikePost(postId, jwt.getSubject());
	}

	@PostMapping("/{postId}/comments")
	public ResponseEntity<CommentResponse> comment(
		@PathVariable String postId,
		@Valid @RequestBody CreateCommentRequest request,
		@AuthenticationPrincipal Jwt jwt) {
		return ResponseEntity.status(HttpStatus.CREATED)
			.body(postService.addComment(postId, request, jwt.getSubject()));
	}

	private String subject(Jwt jwt) {
		return jwt == null ? null : jwt.getSubject();
	}
}
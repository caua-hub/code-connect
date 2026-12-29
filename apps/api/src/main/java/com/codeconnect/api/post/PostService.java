package com.codeconnect.api.post;

import java.util.List;
import java.util.Locale;
import java.util.Set;
import java.util.TreeSet;

import com.codeconnect.api.exception.InvalidCredentialsException;
import com.codeconnect.api.user.User;
import com.codeconnect.api.user.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class PostService {

	private static final int MAX_QUERY_LENGTH = 200;

	private final PostRepository postRepository;
	private final PostLikeRepository postLikeRepository;
	private final CommentRepository commentRepository;
	private final UserRepository userRepository;

	public PostService(PostRepository postRepository, PostLikeRepository postLikeRepository,
		CommentRepository commentRepository, UserRepository userRepository) {
		this.postRepository = postRepository;
		this.postLikeRepository = postLikeRepository;
		this.commentRepository = commentRepository;
		this.userRepository = userRepository;
	}

	@Transactional(readOnly = true)
	public List<PostResponse> listPosts(String query, String tag, String sort, String currentUserId) {
		String normalizedQuery = query == null ? "" : query.strip();
		if (normalizedQuery.length() > MAX_QUERY_LENGTH) {
			throw new InvalidPostQueryException("query must contain at most " + MAX_QUERY_LENGTH + " characters.");
		}

		String normalizedTag = tag == null || tag.isBlank() ? null : tag.strip();
		if (normalizedTag != null && normalizedTag.length() > 50) {
			throw new InvalidPostQueryException("tag must contain at most 50 characters.");
		}

		String normalizedSort = normalizeSort(sort);
		return postRepository.search(normalizedQuery, normalizedTag, normalizedSort).stream()
			.map(post -> toResponse(post, currentUserId, List.of()))
			.toList();
	}

	@Transactional(readOnly = true)
	public PostResponse getPost(String postId, String currentUserId) {
		Post post = getPostEntity(postId);
		List<CommentResponse> comments = commentRepository.findByPost_IdOrderByCreatedAtAsc(postId).stream()
			.map(CommentResponse::from)
			.toList();
		return toResponse(post, currentUserId, comments);
	}

	@Transactional
	public PostResponse createPost(CreatePostRequest request, String userId) {
		User author = getAuthenticatedUser(userId);
		Set<String> tags = new TreeSet<>(String.CASE_INSENSITIVE_ORDER);
		request.tags().stream().map(String::strip).forEach(tags::add);
		String thumbnailUrl = request.thumbnailUrl() == null || request.thumbnailUrl().isBlank()
			? null
			: request.thumbnailUrl().strip();
		Post post = new Post(java.util.UUID.randomUUID().toString(), request.title().strip(), request.summary().strip(),
			request.content().strip(), thumbnailUrl, author, tags);
		return toResponse(postRepository.save(post), userId, List.of());
	}

	@Transactional
	public PostResponse likePost(String postId, String userId) {
		Post post = getPostEntity(postId);
		User user = getAuthenticatedUser(userId);
		if (!postLikeRepository.existsByPost_IdAndUser_Id(postId, userId)) {
			postLikeRepository.save(new PostLike(post, user));
		}
		return toResponse(post, userId, List.of());
	}

	@Transactional
	public PostResponse unlikePost(String postId, String userId) {
		Post post = getPostEntity(postId);
		getAuthenticatedUser(userId);
		postLikeRepository.findByPost_IdAndUser_Id(postId, userId).ifPresent(postLikeRepository::delete);
		return toResponse(post, userId, List.of());
	}

	@Transactional
	public CommentResponse addComment(String postId, CreateCommentRequest request, String userId) {
		Post post = getPostEntity(postId);
		User author = getAuthenticatedUser(userId);
		Comment comment = commentRepository.save(new Comment(post, author, request.content().strip()));
		return CommentResponse.from(comment);
	}

	private Post getPostEntity(String postId) {
		return postRepository.findById(postId).orElseThrow(PostNotFoundException::new);
	}

	private User getAuthenticatedUser(String userId) {
		return userRepository.findById(userId).orElseThrow(InvalidCredentialsException::new);
	}

	private PostResponse toResponse(Post post, String currentUserId, List<CommentResponse> comments) {
		String postId = post.id();
		boolean likedByCurrentUser = currentUserId != null
			&& postLikeRepository.existsByPost_IdAndUser_Id(postId, currentUserId);
		return new PostResponse(postId, post.title(), post.summary(), post.content(), post.thumbnailUrl(),
			AuthorResponse.from(post.author()), post.tags().stream().sorted(String.CASE_INSENSITIVE_ORDER).toList(),
			post.createdAt(), postLikeRepository.countByPost_Id(postId), commentRepository.countByPost_Id(postId),
			likedByCurrentUser, comments);
	}

	private String normalizeSort(String sort) {
		String normalized = sort == null ? "recent" : sort.strip().toLowerCase(Locale.ROOT);
		if (!normalized.equals("recent") && !normalized.equals("relevant")) {
			throw new InvalidPostQueryException("sort must be either recent or relevant.");
		}
		return normalized;
	}
}
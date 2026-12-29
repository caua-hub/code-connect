package com.codeconnect.api.post;

import java.util.List;

import com.codeconnect.api.user.UserRepository;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.DefaultApplicationArguments;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.transaction.annotation.Transactional;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertNotNull;
import static org.junit.jupiter.api.Assertions.assertNull;

@SpringBootTest
@Transactional
class PostSeedDataTests {

	private static final List<String> SEEDED_POST_IDS = List.of(
		"00000000-0000-4000-8000-000000000201",
		"00000000-0000-4000-8000-000000000202",
		"00000000-0000-4000-8000-000000000203",
		"00000000-0000-4000-8000-000000000204",
		"00000000-0000-4000-8000-000000000205",
		"00000000-0000-4000-8000-000000000206",
		"00000000-0000-4000-8000-000000000207");

	@Autowired
	private PostRepository postRepository;

	@Autowired
	private UserRepository userRepository;

	@Autowired
	private PostSeedData postSeedData;

	@Autowired
	private PasswordEncoder passwordEncoder;

	@Test
	void seedsStableDemoPostsWithLocalThumbnailsAndMissingThumbnailFallbackCase() {
		long countBeforeReseed = postRepository.count();

		postSeedData.run(new DefaultApplicationArguments(new String[0]));

		assertEquals(countBeforeReseed, postRepository.count());
		List<Post> seededPosts = postRepository.findAllById(SEEDED_POST_IDS);
		assertEquals(SEEDED_POST_IDS.size(), seededPosts.size());
		assertEquals(6, seededPosts.stream().filter(post -> post.thumbnailUrl() != null).count());
		assertEquals(1, seededPosts.stream().filter(post -> post.thumbnailUrl() == null).count());
		assertFalse(seededPosts.stream().anyMatch(post -> post.tags().isEmpty()));

		var demoAuthor = userRepository.findById("00000000-0000-4000-8000-000000000101").orElseThrow();
		assertNotNull(demoAuthor);
		assertFalse(passwordEncoder.matches("demo-password", demoAuthor.passwordHash()));
		assertNull(postRepository.findById("00000000-0000-4000-8000-000000000207").orElseThrow().thumbnailUrl());
	}
}
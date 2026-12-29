package com.codeconnect.api.post;

import java.util.UUID;

import com.jayway.jsonpath.JsonPath;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.boot.webmvc.test.autoconfigure.AutoConfigureMockMvc;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.MvcResult;
import org.springframework.transaction.annotation.Transactional;

import static org.hamcrest.Matchers.hasSize;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@SpringBootTest
@AutoConfigureMockMvc
@Transactional
class PostControllerTests {

	private static final String SEEDED_POST_ID = "00000000-0000-4000-8000-000000000201";
	private static final String EMPTY_THUMBNAIL_POST_ID = "00000000-0000-4000-8000-000000000207";

	@Autowired
	private MockMvc mockMvc;

	@Test
	void exposesFullTextTagFilteredFeedAndPostDetailsWithoutAuthentication() throws Exception {
		mockMvc.perform(get("/api/posts")
				.param("query", "Dashboard")
				.param("tag", "react")
				.param("sort", "relevant"))
			.andExpect(status().isOk())
			.andExpect(jsonPath("$", hasSize(1)))
			.andExpect(jsonPath("$[0].title").value("Dashboard escuro para acompanhar métricas"))
			.andExpect(jsonPath("$[0].author.name").value("Rafael Lima"))
			.andExpect(jsonPath("$[0].likesCount").value(0))
			.andExpect(jsonPath("$[0].likedByCurrentUser").value(false));

		mockMvc.perform(get("/api/posts").param("tag", "missing-tag"))
			.andExpect(status().isOk())
			.andExpect(jsonPath("$", hasSize(0)));

		mockMvc.perform(get("/api/posts/{postId}", EMPTY_THUMBNAIL_POST_ID))
			.andExpect(status().isOk())
			.andExpect(jsonPath("$.thumbnailUrl").doesNotExist())
			.andExpect(jsonPath("$.comments", hasSize(0)));
	}

	@Test
	void requiresAuthenticationForPostCreationLikesAndComments() throws Exception {
		mockMvc.perform(post("/api/posts")
				.contentType(MediaType.APPLICATION_JSON)
				.content("{}"))
			.andExpect(status().isUnauthorized());

		mockMvc.perform(post("/api/posts/{postId}/likes", SEEDED_POST_ID))
			.andExpect(status().isUnauthorized());

		mockMvc.perform(delete("/api/posts/{postId}/likes", SEEDED_POST_ID))
			.andExpect(status().isUnauthorized());

		mockMvc.perform(post("/api/posts/{postId}/comments", SEEDED_POST_ID)
				.contentType(MediaType.APPLICATION_JSON)
				.content("{\"content\":\"A visitor comment\"}"))
			.andExpect(status().isUnauthorized());
	}

	@Test
	void createsPostsAndPersistsLikeAndCommentInteractionsForAuthenticatedUsers() throws Exception {
		AuthSession session = authenticateUser();
		MvcResult created = mockMvc.perform(post("/api/posts")
				.header(HttpHeaders.AUTHORIZATION, session.bearerToken())
				.contentType(MediaType.APPLICATION_JSON)
				.content("""
					{"title":"A post from the API","summary":"A short project summary","content":"A longer project description.","thumbnailUrl":null,"tags":["React","Testing"]}
					"""))
			.andExpect(status().isCreated())
			.andExpect(jsonPath("$.author.id").value(session.userId()))
			.andExpect(jsonPath("$.thumbnailUrl").doesNotExist())
			.andReturn();
		String postId = JsonPath.read(created.getResponse().getContentAsString(), "$.id");

		mockMvc.perform(post("/api/posts/{postId}/likes", postId)
				.header(HttpHeaders.AUTHORIZATION, session.bearerToken()))
			.andExpect(status().isOk())
			.andExpect(jsonPath("$.likesCount").value(1))
			.andExpect(jsonPath("$.likedByCurrentUser").value(true));

		mockMvc.perform(post("/api/posts/{postId}/likes", postId)
				.header(HttpHeaders.AUTHORIZATION, session.bearerToken()))
			.andExpect(status().isOk())
			.andExpect(jsonPath("$.likesCount").value(1));

		mockMvc.perform(delete("/api/posts/{postId}/likes", postId)
				.header(HttpHeaders.AUTHORIZATION, session.bearerToken()))
			.andExpect(status().isOk())
			.andExpect(jsonPath("$.likesCount").value(0))
			.andExpect(jsonPath("$.likedByCurrentUser").value(false));

		mockMvc.perform(post("/api/posts/{postId}/comments", postId)
				.header(HttpHeaders.AUTHORIZATION, session.bearerToken())
				.contentType(MediaType.APPLICATION_JSON)
				.content("{\"content\":\"A persisted comment\"}"))
			.andExpect(status().isCreated())
			.andExpect(jsonPath("$.content").value("A persisted comment"))
			.andExpect(jsonPath("$.author.id").value(session.userId()));

		mockMvc.perform(get("/api/posts/{postId}", postId))
			.andExpect(status().isOk())
			.andExpect(jsonPath("$.commentsCount").value(1))
			.andExpect(jsonPath("$.comments[0].content").value("A persisted comment"));
	}

	@Test
	void ordersTextMatchesByPostgreSqlRelevance() throws Exception {
		AuthSession session = authenticateUser();
		MvcResult titleMatch = mockMvc.perform(post("/api/posts")
				.header(HttpHeaders.AUTHORIZATION, session.bearerToken())
				.contentType(MediaType.APPLICATION_JSON)
				.content("""
					{"title":"Dashboard overview","summary":"Short summary","content":"An accessible project interface.","tags":["Search"]}
					"""))
			.andExpect(status().isCreated())
			.andReturn();
		String titleMatchId = JsonPath.read(titleMatch.getResponse().getContentAsString(), "$.id");

		mockMvc.perform(post("/api/posts")
				.header(HttpHeaders.AUTHORIZATION, session.bearerToken())
				.contentType(MediaType.APPLICATION_JSON)
				.content("""
					{"title":"Component notes","summary":"Dashboard","content":"Supporting project notes.","tags":["Search"]}
					"""))
			.andExpect(status().isCreated());

		mockMvc.perform(get("/api/posts")
				.param("query", "Dashboard")
				.param("tag", "Search")
				.param("sort", "relevant"))
			.andExpect(status().isOk())
			.andExpect(jsonPath("$", hasSize(2)))
			.andExpect(jsonPath("$[0].id").value(titleMatchId));
	}

	@Test
	void ranksRelevantPostsByEngagementAndRejectsInvalidRequests() throws Exception {
		AuthSession session = authenticateUser();
		mockMvc.perform(post("/api/posts/{postId}/likes", EMPTY_THUMBNAIL_POST_ID)
				.header(HttpHeaders.AUTHORIZATION, session.bearerToken()))
			.andExpect(status().isOk());

		mockMvc.perform(get("/api/posts").param("sort", "relevant"))
			.andExpect(status().isOk())
			.andExpect(jsonPath("$[0].id").value(EMPTY_THUMBNAIL_POST_ID));

		mockMvc.perform(get("/api/posts").param("sort", "popular"))
			.andExpect(status().isBadRequest());

		mockMvc.perform(get("/api/posts/{postId}", "missing-post"))
			.andExpect(status().isNotFound());

		mockMvc.perform(post("/api/posts")
				.header(HttpHeaders.AUTHORIZATION, session.bearerToken())
				.contentType(MediaType.APPLICATION_JSON)
				.content("""
					{"title":" ","summary":"Summary","content":"Valid content","tags":[]}
					"""))
			.andExpect(status().isBadRequest());

		mockMvc.perform(post("/api/posts/{postId}/comments", EMPTY_THUMBNAIL_POST_ID)
				.header(HttpHeaders.AUTHORIZATION, session.bearerToken())
				.contentType(MediaType.APPLICATION_JSON)
				.content("{\"content\":\" \"}"))
			.andExpect(status().isBadRequest());
	}

	private AuthSession authenticateUser() throws Exception {
		String email = "post-test-" + UUID.randomUUID() + "@example.com";
		MvcResult registration = mockMvc.perform(post("/api/users")
				.contentType(MediaType.APPLICATION_JSON)
				.content("""
					{"name":"API Builder","email":"%s","password":"StrongPass123"}
					""".formatted(email)))
			.andExpect(status().isCreated())
			.andReturn();
		String userId = JsonPath.read(registration.getResponse().getContentAsString(), "$.id");

		MvcResult login = mockMvc.perform(post("/api/auth/login")
				.contentType(MediaType.APPLICATION_JSON)
				.content("""
					{"email":"%s","password":"StrongPass123"}
					""".formatted(email)))
			.andExpect(status().isOk())
			.andReturn();
		String token = JsonPath.read(login.getResponse().getContentAsString(), "$.accessToken");
		return new AuthSession(userId, "Bearer " + token);
	}

	private record AuthSession(String userId, String bearerToken) {
	}
}
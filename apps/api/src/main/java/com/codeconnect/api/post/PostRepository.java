package com.codeconnect.api.post;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface PostRepository extends JpaRepository<Post, String> {

	@Query(value = """
		SELECT p.*
		FROM posts p
		WHERE (:query = '' OR p.search_vector @@ websearch_to_tsquery('simple', CAST(:query AS text)))
			AND (:tag IS NULL OR EXISTS (
				SELECT 1 FROM post_tags pt
				WHERE pt.post_id = p.id AND lower(pt.tag) = lower(CAST(:tag AS text))
			))
		ORDER BY
			CASE WHEN :sort = 'relevant' AND :query <> ''
				THEN ts_rank(p.search_vector, websearch_to_tsquery('simple', CAST(:query AS text)))
			END DESC NULLS LAST,
			CASE WHEN :sort = 'relevant' AND :query = '' THEN
				(SELECT count(*) FROM post_likes pl WHERE pl.post_id = p.id)
				+ (SELECT count(*) FROM comments c WHERE c.post_id = p.id)
			END DESC NULLS LAST,
			p.created_at DESC
		""", nativeQuery = true)
	List<Post> search(@Param("query") String query, @Param("tag") String tag, @Param("sort") String sort);
}
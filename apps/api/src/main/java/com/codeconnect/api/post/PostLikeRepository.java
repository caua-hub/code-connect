package com.codeconnect.api.post;

import java.util.Optional;

import org.springframework.data.jpa.repository.JpaRepository;

public interface PostLikeRepository extends JpaRepository<PostLike, String> {

	boolean existsByPost_IdAndUser_Id(String postId, String userId);

	Optional<PostLike> findByPost_IdAndUser_Id(String postId, String userId);

	long countByPost_Id(String postId);
}
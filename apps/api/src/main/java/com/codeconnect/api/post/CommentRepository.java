package com.codeconnect.api.post;

import java.util.List;

import org.springframework.data.jpa.repository.JpaRepository;

public interface CommentRepository extends JpaRepository<Comment, String> {

	List<Comment> findByPost_IdOrderByCreatedAtAsc(String postId);

	long countByPost_Id(String postId);
}
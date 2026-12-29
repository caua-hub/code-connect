package com.codeconnect.api.post;

import java.time.Instant;
import java.util.UUID;

import com.codeconnect.api.user.User;
import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;

@Entity
@Table(name = "post_likes", uniqueConstraints = {
	@UniqueConstraint(name = "uk_post_likes_post_user", columnNames = {"post_id", "user_id"})
})
public class PostLike {

	@Id
	@Column(nullable = false, length = 36)
	private String id;

	@ManyToOne(fetch = FetchType.LAZY, optional = false)
	@JoinColumn(name = "post_id", nullable = false)
	private Post post;

	@ManyToOne(fetch = FetchType.LAZY, optional = false)
	@JoinColumn(name = "user_id", nullable = false)
	private User user;

	@Column(name = "created_at", nullable = false, updatable = false)
	private Instant createdAt;

	protected PostLike() {
	}

	public PostLike(Post post, User user) {
		this.id = UUID.randomUUID().toString();
		this.post = post;
		this.user = user;
	}

	@PrePersist
	void setCreatedAtIfMissing() {
		if (createdAt == null) {
			createdAt = Instant.now();
		}
	}

	public String id() {
		return id;
	}

	public Post post() {
		return post;
	}

	public User user() {
		return user;
	}

	public Instant createdAt() {
		return createdAt;
	}
}
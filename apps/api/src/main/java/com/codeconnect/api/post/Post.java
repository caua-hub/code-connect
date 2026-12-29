package com.codeconnect.api.post;

import java.time.Instant;
import java.util.LinkedHashSet;
import java.util.Set;

import com.codeconnect.api.user.User;
import jakarta.persistence.CollectionTable;
import jakarta.persistence.Column;
import jakarta.persistence.ElementCollection;
import jakarta.persistence.Entity;
import jakarta.persistence.FetchType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import jakarta.persistence.PrePersist;
import jakarta.persistence.Table;

@Entity
@Table(name = "posts")
public class Post {

	@Id
	@Column(nullable = false, length = 36)
	private String id;

	@Column(nullable = false, length = 160)
	private String title;

	@Column(nullable = false, length = 300)
	private String summary;

	@Column(nullable = false, columnDefinition = "text")
	private String content;

	@Column(name = "thumbnail_url", length = 2048)
	private String thumbnailUrl;

	@ManyToOne(fetch = FetchType.LAZY, optional = false)
	@JoinColumn(name = "author_id", nullable = false)
	private User author;

	@Column(name = "created_at", nullable = false, updatable = false)
	private Instant createdAt;

	@ElementCollection(fetch = FetchType.LAZY)
	@CollectionTable(name = "post_tags", joinColumns = @JoinColumn(name = "post_id"))
	@Column(name = "tag", nullable = false, length = 50)
	private Set<String> tags = new LinkedHashSet<>();

	protected Post() {
	}

	public Post(String id, String title, String summary, String content, String thumbnailUrl, User author,
		Set<String> tags) {
		this.id = id;
		this.title = title;
		this.summary = summary;
		this.content = content;
		this.thumbnailUrl = thumbnailUrl;
		this.author = author;
		this.tags = new LinkedHashSet<>(tags);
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

	public String title() {
		return title;
	}

	public String summary() {
		return summary;
	}

	public String content() {
		return content;
	}

	public String thumbnailUrl() {
		return thumbnailUrl;
	}

	public User author() {
		return author;
	}

	public Instant createdAt() {
		return createdAt;
	}

	public Set<String> tags() {
		return Set.copyOf(tags);
	}
}
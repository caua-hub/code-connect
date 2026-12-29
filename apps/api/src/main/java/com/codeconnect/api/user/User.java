package com.codeconnect.api.user;

import java.util.Locale;

import jakarta.persistence.Column;
import jakarta.persistence.Entity;
import jakarta.persistence.Id;
import jakarta.persistence.Table;
import jakarta.persistence.UniqueConstraint;

@Entity
@Table(name = "users", uniqueConstraints = {
	@UniqueConstraint(name = "uk_users_normalized_email", columnNames = "normalized_email")
})
public class User {

	@Id
	@Column(nullable = false, length = 36)
	private String id;

	@Column(nullable = false)
	private String name;

	@Column(nullable = false)
	private String email;

	@Column(name = "normalized_email", nullable = false)
	private String normalizedEmail;

	@Column(name = "password_hash", nullable = false)
	private String passwordHash;

	protected User() {
	}

	public User(String id, String name, String email, String passwordHash) {
		this.id = id;
		this.name = name;
		this.email = email;
		this.normalizedEmail = email.toLowerCase(Locale.ROOT);
		this.passwordHash = passwordHash;
	}

	public String id() {
		return id;
	}

	public String name() {
		return name;
	}

	public String email() {
		return email;
	}

	public String passwordHash() {
		return passwordHash;
	}
}
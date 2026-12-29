package com.codeconnect.api.auth;

import java.time.Duration;
import java.time.Instant;

import com.codeconnect.api.user.User;
import org.springframework.security.oauth2.jose.jws.MacAlgorithm;
import org.springframework.security.oauth2.jwt.JwtClaimsSet;
import org.springframework.security.oauth2.jwt.JwtEncoder;
import org.springframework.security.oauth2.jwt.JwtEncoderParameters;
import org.springframework.security.oauth2.jwt.JwsHeader;
import org.springframework.stereotype.Service;

@Service
public class JwtService {

	public static final Duration TOKEN_TTL = Duration.ofHours(1);

	private final JwtEncoder jwtEncoder;

	public JwtService(JwtEncoder jwtEncoder) {
		this.jwtEncoder = jwtEncoder;
	}

	public TokenResponse issueToken(User user) {
		Instant issuedAt = Instant.now();
		JwtClaimsSet claims = JwtClaimsSet.builder()
			.issuer(JwtConfigConstants.ISSUER)
			.issuedAt(issuedAt)
			.expiresAt(issuedAt.plus(TOKEN_TTL))
			.subject(user.id())
			.build();
		JwsHeader header = JwsHeader.with(MacAlgorithm.HS256).build();
		String accessToken = jwtEncoder.encode(JwtEncoderParameters.from(header, claims)).getTokenValue();

		return new TokenResponse(accessToken, "Bearer", TOKEN_TTL.toSeconds());
	}
}
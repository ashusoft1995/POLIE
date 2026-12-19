package et.gov.police.dto;

import java.time.Instant;

public record LocationVerificationResponse(String token, Instant validUntil) {
}

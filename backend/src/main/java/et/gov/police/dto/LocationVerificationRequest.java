package et.gov.police.dto;

public record LocationVerificationRequest(
        double latitude,
        double longitude,
        double accuracy,
        long timestamp) {
}

package et.gov.police.dto;

public record UserProfileResponse(
        String name,
        String email,
        String phone,
        String nationalId,
        String dateOfBirth,
        String gender,
        String address,
        String city,
        String badge,
        String rank,
        String department,
        String location,
        String bio,
        String avatarDataUrl) {
}

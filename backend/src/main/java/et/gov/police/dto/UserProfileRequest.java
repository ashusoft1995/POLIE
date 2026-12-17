package et.gov.police.dto;

public record UserProfileRequest(
        String name,
        String phone,
        String nationalId,
        String idNumber,
        String dateOfBirth,
        String gender,
        String address,
        String city,
        String location,
        String bio,
        String rank,
        String department) {
}

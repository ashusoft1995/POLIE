package et.gov.police.dto;

public record ActivateAccountRequest(String token, String password, String confirmPassword) {}

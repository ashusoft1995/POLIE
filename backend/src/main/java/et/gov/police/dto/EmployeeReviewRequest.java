package et.gov.police.dto;

public record EmployeeReviewRequest(Boolean approved, String remarks, String role) {
    public EmployeeReviewRequest(Boolean approved, String remarks) {
        this(approved, remarks, null);
    }
}

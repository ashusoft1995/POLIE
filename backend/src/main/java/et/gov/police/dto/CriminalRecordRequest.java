package et.gov.police.dto;

import java.time.LocalDate;

public record CriminalRecordRequest(
        String fullName,
        String aliases,
        String nationalId,
        LocalDate dateOfBirth,
        String gender,
        String offence,
        String caseNumber,
        String status,
        String lastKnownAddress,
        String notes) {
}

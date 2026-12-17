package et.gov.police.dto;

import et.gov.police.model.CriminalRecord;

import java.time.LocalDate;
import java.time.LocalDateTime;

public record CriminalRecordResponse(
        Long id,
        String fullName,
        String aliases,
        String nationalId,
        LocalDate dateOfBirth,
        String gender,
        String offence,
        String caseNumber,
        String status,
        String lastKnownAddress,
        String notes,
        String registeredBy,
        LocalDateTime createdAt,
        LocalDateTime updatedAt) {

    public static CriminalRecordResponse from(CriminalRecord record) {
        return new CriminalRecordResponse(
                record.getId(),
                record.getFullName(),
                record.getAliases(),
                record.getNationalId(),
                record.getDateOfBirth(),
                record.getGender(),
                record.getOffence(),
                record.getCaseNumber(),
                record.getStatus().name(),
                record.getLastKnownAddress(),
                record.getNotes(),
                record.getRegisteredBy() == null ? null : record.getRegisteredBy().getFullName(),
                record.getCreatedAt(),
                record.getUpdatedAt());
    }
}

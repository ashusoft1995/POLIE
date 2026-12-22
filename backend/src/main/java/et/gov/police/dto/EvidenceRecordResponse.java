package et.gov.police.dto;

import et.gov.police.model.Evidence;

import java.time.LocalDateTime;

public record EvidenceRecordResponse(
        Long id,
        String evidenceNumber,
        Long caseId,
        String caseNumber,
        String type,
        String description,
        String fileName,
        String contentType,
        Long fileSize,
        LocalDateTime collectedDate,
        String collectedBy,
        String notes) {

    public static EvidenceRecordResponse from(Evidence evidence) {
        return new EvidenceRecordResponse(
                evidence.getId(),
                evidence.getEvidenceNumber(),
                evidence.getCaseEntity().getId(),
                evidence.getCaseEntity().getCaseNumber(),
                evidence.getType().name(),
                evidence.getDescription(),
                evidence.getFileName(),
                evidence.getContentType(),
                evidence.getFileSize(),
                evidence.getCollectedDate(),
                evidence.getCollectedBy().getFullName(),
                evidence.getNotes());
    }
}

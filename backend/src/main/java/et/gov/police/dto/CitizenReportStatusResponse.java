package et.gov.police.dto;

import java.time.LocalDateTime;

public record CitizenReportStatusResponse(
        String referenceNumber,
        String type,
        String status,
        LocalDateTime submittedAt) {}

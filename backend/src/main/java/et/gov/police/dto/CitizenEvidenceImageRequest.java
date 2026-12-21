package et.gov.police.dto;

public record CitizenEvidenceImageRequest(
        String fileName,
        String contentType,
        String dataUrl) {}

package et.gov.police.service;

import et.gov.police.dto.CitizenEvidenceImageRequest;
import et.gov.police.exception.ValidationException;
import et.gov.police.model.CitizenEvidenceImage;

import java.util.ArrayList;
import java.util.Base64;
import java.util.List;
import java.util.Set;

final class CitizenEvidenceImageValidator {
    private static final int MAX_IMAGE_COUNT = 3;
    private static final int MAX_IMAGE_BYTES = 5 * 1024 * 1024;
    private static final int MAX_TOTAL_BYTES = 10 * 1024 * 1024;
    private static final Set<String> ALLOWED_TYPES = Set.of("image/jpeg", "image/png", "image/webp");

    private CitizenEvidenceImageValidator() {}

    static List<CitizenEvidenceImage> validateAndMap(List<CitizenEvidenceImageRequest> requests) {
        if (requests == null || requests.isEmpty()) return List.of();
        if (requests.size() > MAX_IMAGE_COUNT) {
            throw new ValidationException("Up to three evidence images may be attached.");
        }

        List<CitizenEvidenceImage> images = new ArrayList<>(requests.size());
        int totalBytes = 0;
        for (CitizenEvidenceImageRequest request : requests) {
            if (request == null || request.fileName() == null || request.contentType() == null
                    || request.dataUrl() == null || !ALLOWED_TYPES.contains(request.contentType())) {
                throw new ValidationException("A valid JPEG, PNG, or WebP evidence image is required.");
            }

            String prefix = "data:" + request.contentType() + ";base64,";
            if (!request.dataUrl().startsWith(prefix)) {
                throw new ValidationException("The evidence image data is invalid.");
            }
            int maxEncodedLength = prefix.length() + 4 * ((MAX_IMAGE_BYTES + 2) / 3);
            if (request.dataUrl().length() > maxEncodedLength) {
                throw new ValidationException("Each evidence image must be smaller than 5 MB.");
            }

            byte[] data;
            try {
                data = Base64.getDecoder().decode(request.dataUrl().substring(prefix.length()));
            } catch (IllegalArgumentException exception) {
                throw new ValidationException("The evidence image data is invalid.");
            }
            if (data.length == 0 || data.length > MAX_IMAGE_BYTES) {
                throw new ValidationException("Each evidence image must be smaller than 5 MB.");
            }
            totalBytes += data.length;
            if (totalBytes > MAX_TOTAL_BYTES) {
                throw new ValidationException("Evidence images must total no more than 10 MB.");
            }

            String fileName = request.fileName().replaceAll("[\\\\/\\r\\n\\u0000]", "_").trim();
            if (fileName.isBlank() || fileName.length() > 255) {
                throw new ValidationException("A valid evidence image file name is required.");
            }

            images.add(new CitizenEvidenceImage(
                    fileName,
                    request.contentType(),
                    Base64.getEncoder().encodeToString(data)));
        }
        return List.copyOf(images);
    }
}

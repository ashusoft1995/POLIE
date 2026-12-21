package et.gov.police.service;

import et.gov.police.dto.CitizenEvidenceImageRequest;
import et.gov.police.exception.ValidationException;
import et.gov.police.model.CitizenEvidenceImage;
import org.junit.jupiter.api.Test;

import java.util.Base64;
import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;

class CitizenEvidenceImageValidatorTest {
    @Test
    void acceptsAndStoresValidImageData() {
        String encodedImage = Base64.getEncoder().encodeToString(new byte[] {1, 2, 3});
        List<CitizenEvidenceImage> images = CitizenEvidenceImageValidator.validateAndMap(List.of(
                new CitizenEvidenceImageRequest(
                        "scene.jpg",
                        "image/jpeg",
                        "data:image/jpeg;base64," + encodedImage)));

        assertEquals(1, images.size());
        assertEquals("scene.jpg", images.get(0).getFileName());
        assertEquals("image/jpeg", images.get(0).getContentType());
        assertEquals(encodedImage, images.get(0).getImageData());
    }

    @Test
    void rejectsUnsupportedImageTypesAndMalformedData() {
        assertThrows(ValidationException.class, () -> CitizenEvidenceImageValidator.validateAndMap(List.of(
                new CitizenEvidenceImageRequest("scene.gif", "image/gif", "data:image/gif;base64,AAAA"))));
        assertThrows(ValidationException.class, () -> CitizenEvidenceImageValidator.validateAndMap(List.of(
                new CitizenEvidenceImageRequest("scene.jpg", "image/jpeg", "data:image/jpeg;base64,not-base64"))));
    }

    @Test
    void limitsEvidenceImageCount() {
        CitizenEvidenceImageRequest image =
                new CitizenEvidenceImageRequest("scene.jpg", "image/jpeg", "data:image/jpeg;base64,AQ==");

        assertThrows(ValidationException.class,
                () -> CitizenEvidenceImageValidator.validateAndMap(List.of(image, image, image, image)));
    }
}

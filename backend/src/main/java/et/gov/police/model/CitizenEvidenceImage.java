package et.gov.police.model;

import jakarta.persistence.Column;
import jakarta.persistence.Embeddable;

@Embeddable
public class CitizenEvidenceImage {
    @Column(name = "file_name", nullable = false, length = 255)
    private String fileName;

    @Column(name = "content_type", nullable = false, length = 50)
    private String contentType;

    @Column(name = "image_data", nullable = false, columnDefinition = "TEXT")
    private String imageData;

    protected CitizenEvidenceImage() {}

    public CitizenEvidenceImage(String fileName, String contentType, String imageData) {
        this.fileName = fileName;
        this.contentType = contentType;
        this.imageData = imageData;
    }

    public String getFileName() { return fileName; }
    public String getContentType() { return contentType; }
    public String getImageData() { return imageData; }
}

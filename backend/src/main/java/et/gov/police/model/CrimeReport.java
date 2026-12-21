package et.gov.police.model;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import java.time.LocalDateTime;
import java.util.ArrayList;
import java.util.List;

@Entity
@Table(name = "crime_reports")
public class CrimeReport {
    
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    @Column(nullable = false)
    private String reporterName;
    
    @Column(nullable = false)
    private String reporterPhone;
    
    private String reporterEmail;
    
    @Column(nullable = false)
    private String reporterAddress;

    @Column(length = 20)
    private String citizenNumber;
    
    @Column(nullable = false)
    private String crimeType;
    
    @Column(nullable = false, columnDefinition = "TEXT")
    private String description;
    
    @Column(nullable = false)
    private String incidentLocation;

    @Column(nullable = false, columnDefinition = "boolean not null default false")
    private boolean descriptionNeedsReview = false;
    
    @Column(nullable = false)
    private LocalDateTime incidentDate;
    
    private String suspectDescription;
    
    @Column(nullable = false)
    @Enumerated(EnumType.STRING)
    private ReportStatus status = ReportStatus.PENDING;
    
    @Column(nullable = false)
    private LocalDateTime submittedAt = LocalDateTime.now();
    
    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "assigned_to")
    @JsonIgnoreProperties({"password","resetOtp","resetOtpExpiry","failedLoginAttempts","accountLocked","enabled","lastLoginAt","createdAt","updatedAt"})
    private User assignedOfficer;
    
    private LocalDateTime assignedAt;
    
    @Column(columnDefinition = "TEXT")
    private String officerNotes;
    
    private String caseNumber;
    
    private Boolean isUrgent = false;

    @JsonIgnore
    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "submitted_by_id")
    private User submittedBy;

    @ElementCollection(fetch = FetchType.LAZY)
    @CollectionTable(name = "crime_report_evidence_images", joinColumns = @JoinColumn(name = "crime_report_id"))
    @OrderColumn(name = "image_order")
    private List<CitizenEvidenceImage> evidenceImages = new ArrayList<>();
    
    public enum ReportStatus {
        PENDING,
        UNDER_REVIEW,
        ASSIGNED,
        INVESTIGATING,
        PENDING_COURT,
        RESOLVED,
        CLOSED,
        REJECTED
    }
    
    // Constructors
    public CrimeReport() {}
    
    // Getters
    public Long getId() { return id; }
    @JsonIgnore
    public String getReporterName() { return reporterName; }
    @JsonIgnore
    public String getReporterPhone() { return reporterPhone; }
    @JsonIgnore
    public String getReporterEmail() { return reporterEmail; }
    @JsonIgnore
    public String getReporterAddress() { return reporterAddress; }
    public String getCitizenNumber() { return citizenNumber; }
    public String getCrimeType() { return crimeType; }
    public String getDescription() { return description; }
    public String getIncidentLocation() { return incidentLocation; }
    public boolean isDescriptionNeedsReview() { return descriptionNeedsReview; }
    public LocalDateTime getIncidentDate() { return incidentDate; }
    public String getSuspectDescription() { return suspectDescription; }
    public ReportStatus getStatus() { return status; }
    public LocalDateTime getSubmittedAt() { return submittedAt; }
    public User getAssignedOfficer() { return assignedOfficer; }
    public LocalDateTime getAssignedAt() { return assignedAt; }
    public String getOfficerNotes() { return officerNotes; }
    public String getCaseNumber() { return caseNumber; }
    public Boolean getIsUrgent() { return isUrgent; }
    public User getSubmittedBy() { return submittedBy; }
    public List<CitizenEvidenceImage> getEvidenceImages() { return evidenceImages; }
    
    // Setters
    public void setId(Long id) { this.id = id; }
    public void setReporterName(String reporterName) { this.reporterName = reporterName; }
    public void setReporterPhone(String reporterPhone) { this.reporterPhone = reporterPhone; }
    public void setReporterEmail(String reporterEmail) { this.reporterEmail = reporterEmail; }
    public void setReporterAddress(String reporterAddress) { this.reporterAddress = reporterAddress; }
    public void setCitizenNumber(String citizenNumber) { this.citizenNumber = citizenNumber; }
    public void setCrimeType(String crimeType) { this.crimeType = crimeType; }
    public void setDescription(String description) { this.description = description; }
    public void setIncidentLocation(String incidentLocation) { this.incidentLocation = incidentLocation; }
    public void setDescriptionNeedsReview(boolean descriptionNeedsReview) { this.descriptionNeedsReview = descriptionNeedsReview; }
    public void setIncidentDate(LocalDateTime incidentDate) { this.incidentDate = incidentDate; }
    public void setSuspectDescription(String suspectDescription) { this.suspectDescription = suspectDescription; }
    public void setStatus(ReportStatus status) { this.status = status; }
    public void setSubmittedAt(LocalDateTime submittedAt) { this.submittedAt = submittedAt; }
    public void setAssignedOfficer(User assignedOfficer) { this.assignedOfficer = assignedOfficer; }
    public void setAssignedAt(LocalDateTime assignedAt) { this.assignedAt = assignedAt; }
    public void setOfficerNotes(String officerNotes) { this.officerNotes = officerNotes; }
    public void setCaseNumber(String caseNumber) { this.caseNumber = caseNumber; }
    public void setIsUrgent(Boolean isUrgent) { this.isUrgent = isUrgent; }
    public void setSubmittedBy(User submittedBy) { this.submittedBy = submittedBy; }
    public void setEvidenceImages(List<CitizenEvidenceImage> evidenceImages) {
        this.evidenceImages = evidenceImages == null ? new ArrayList<>() : new ArrayList<>(evidenceImages);
    }
}

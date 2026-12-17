package et.gov.police.model;

import jakarta.persistence.*;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "criminal_records", indexes = {
        @Index(name = "idx_criminal_records_name", columnList = "full_name"),
        @Index(name = "idx_criminal_records_case", columnList = "case_number")
})
public class CriminalRecord {
    public enum Status {
        UNDER_INVESTIGATION, ARRESTED, CHARGED, CONVICTED, ACQUITTED, RELEASED
    }

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "full_name", nullable = false, length = 150)
    private String fullName;

    @Column(length = 150)
    private String aliases;

    @Column(name = "national_id", length = 50)
    private String nationalId;

    @Column(name = "date_of_birth")
    private LocalDate dateOfBirth;

    @Column(length = 20)
    private String gender;

    @Column(name = "offence", nullable = false, length = 120)
    private String offence;

    @Column(name = "case_number", length = 80)
    private String caseNumber;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    private Status status = Status.UNDER_INVESTIGATION;

    @Column(name = "last_known_address", columnDefinition = "TEXT")
    private String lastKnownAddress;

    @Column(columnDefinition = "TEXT")
    private String notes;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "registered_by_id")
    private User registeredBy;

    @CreationTimestamp
    @Column(name = "created_at", updatable = false)
    private LocalDateTime createdAt;

    @UpdateTimestamp
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    public Long getId() { return id; }
    public String getFullName() { return fullName; }
    public String getAliases() { return aliases; }
    public String getNationalId() { return nationalId; }
    public LocalDate getDateOfBirth() { return dateOfBirth; }
    public String getGender() { return gender; }
    public String getOffence() { return offence; }
    public String getCaseNumber() { return caseNumber; }
    public Status getStatus() { return status; }
    public String getLastKnownAddress() { return lastKnownAddress; }
    public String getNotes() { return notes; }
    public User getRegisteredBy() { return registeredBy; }
    public LocalDateTime getCreatedAt() { return createdAt; }
    public LocalDateTime getUpdatedAt() { return updatedAt; }

    public void setFullName(String value) { fullName = value; }
    public void setAliases(String value) { aliases = value; }
    public void setNationalId(String value) { nationalId = value; }
    public void setDateOfBirth(LocalDate value) { dateOfBirth = value; }
    public void setGender(String value) { gender = value; }
    public void setOffence(String value) { offence = value; }
    public void setCaseNumber(String value) { caseNumber = value; }
    public void setStatus(Status value) { status = value; }
    public void setLastKnownAddress(String value) { lastKnownAddress = value; }
    public void setNotes(String value) { notes = value; }
    public void setRegisteredBy(User value) { registeredBy = value; }
}

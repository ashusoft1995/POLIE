package et.gov.police.service;

import et.gov.police.dto.CaseRequest;
import et.gov.police.exception.ResourceNotFoundException;
import et.gov.police.exception.ValidationException;
import et.gov.police.model.Case;
import et.gov.police.model.CrimeReport;
import et.gov.police.model.Role;
import et.gov.police.model.User;
import et.gov.police.repository.CaseRepository;
import et.gov.police.repository.CrimeReportRepository;
import et.gov.police.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.time.format.DateTimeParseException;
import java.util.List;
import java.util.Locale;
import java.util.UUID;

@Service
@Transactional
public class CaseService {
    private final CaseRepository caseRepository;
    private final CrimeReportRepository crimeReportRepository;
    private final UserRepository userRepository;

    public CaseService(
            CaseRepository caseRepository,
            CrimeReportRepository crimeReportRepository,
            UserRepository userRepository) {
        this.caseRepository = caseRepository;
        this.crimeReportRepository = crimeReportRepository;
        this.userRepository = userRepository;
    }

    @Transactional(readOnly = true)
    public List<Case> getAllCases() {
        return caseRepository.findAllByOrderByCreatedAtDesc();
    }

    @Transactional(readOnly = true)
    public Case getCaseById(Long id) {
        return caseRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Case not found"));
    }

    @Transactional(readOnly = true)
    public Case getCaseByCaseNumber(String caseNumber) {
        return caseRepository.findByCaseNumber(caseNumber)
                .orElseThrow(() -> new ResourceNotFoundException("Case not found"));
    }

    @Transactional(readOnly = true)
    public List<Case> getCasesByDetective(Long detectiveId) {
        User detective = getDetective(detectiveId);
        return caseRepository.findByAssignedDetectiveOrderByCreatedAtDesc(detective);
    }

    @Transactional(readOnly = true)
    public List<Case> getCasesByStatus(Case.CaseStatus status) {
        return caseRepository.findByStatusOrderByCreatedAtDesc(status);
    }

    public Case createCase(CaseRequest request, Long createdById) {
        validateCaseRequest(request);
        User detective = getDetective(request.getAssignedDetectiveId());
        User createdBy = userRepository.findById(createdById)
                .orElseThrow(() -> new ResourceNotFoundException("Creating officer not found"));
        Case.CaseType caseType = parseEnum(
                request.getCaseType(), Case.CaseType.class, "Invalid case type");
        Case.CasePriority priority = request.getPriority() == null || request.getPriority().isBlank()
                ? Case.CasePriority.MEDIUM
                : parseEnum(request.getPriority(), Case.CasePriority.class, "Invalid case priority");
        LocalDateTime incidentDate = parseIncidentDate(request.getIncidentDate());
        LocalDateTime now = LocalDateTime.now();

        CrimeReport report = null;
        if (request.getCrimeReportId() != null) {
            report = crimeReportRepository.findById(request.getCrimeReportId())
                    .orElseThrow(() -> new ResourceNotFoundException("Crime report not found"));
            if (report.getStatus() == CrimeReport.ReportStatus.REJECTED
                    || report.getStatus() == CrimeReport.ReportStatus.CLOSED
                    || report.getStatus() == CrimeReport.ReportStatus.RESOLVED) {
                throw new ValidationException("A closed or rejected report cannot be forwarded.");
            }

            var existingCase = caseRepository.findByRelatedCrimeReport(report);
            if (existingCase.isPresent()) {
                Case caseEntity = existingCase.get();
                caseEntity.setAssignedDetective(detective);
                caseEntity.setAssignedAt(now);
                updateReportAssignment(report, detective, now);
                return caseRepository.save(caseEntity);
            }
        }

        Case caseEntity = new Case();
        caseEntity.setCaseNumber("CASE-" + UUID.randomUUID().toString().toUpperCase(Locale.ROOT));
        caseEntity.setTitle(request.getTitle().trim());
        caseEntity.setCaseType(caseType);
        caseEntity.setDescription(request.getDescription().trim());
        caseEntity.setPriority(priority);
        caseEntity.setStatus(Case.CaseStatus.OPEN);
        caseEntity.setAssignedDetective(detective);
        caseEntity.setCreatedBy(createdBy);
        caseEntity.setCreatedAt(now);
        caseEntity.setAssignedAt(now);
        caseEntity.setLocation(request.getLocation().trim());
        caseEntity.setIncidentDate(incidentDate);
        if (report != null) {
            caseEntity.setRelatedCrimeReport(report);
            updateReportAssignment(report, detective, now);
        }

        return caseRepository.save(caseEntity);
    }

    public Case updateCaseStatus(Long id, Case.CaseStatus status) {
        Case caseEntity = getCaseById(id);
        caseEntity.setStatus(status);
        if (status == Case.CaseStatus.CLOSED_SOLVED || status == Case.CaseStatus.CLOSED_UNSOLVED) {
            caseEntity.setClosedAt(LocalDateTime.now());
        }
        return caseRepository.save(caseEntity);
    }

    public Case updateInvestigationNotes(Long id, String notes) {
        Case caseEntity = getCaseById(id);
        caseEntity.setInvestigationNotes(notes);
        return caseRepository.save(caseEntity);
    }

    public Case closeCase(Long id, Case.CaseStatus status, String closureNotes) {
        if (status != Case.CaseStatus.CLOSED_SOLVED && status != Case.CaseStatus.CLOSED_UNSOLVED) {
            throw new ValidationException("Case status must be CLOSED_SOLVED or CLOSED_UNSOLVED.");
        }
        Case caseEntity = getCaseById(id);
        caseEntity.setStatus(status);
        caseEntity.setClosureNotes(closureNotes);
        caseEntity.setClosedAt(LocalDateTime.now());
        return caseRepository.save(caseEntity);
    }

    @Transactional(readOnly = true)
    public Long countByStatus(Case.CaseStatus status) {
        return caseRepository.countByStatus(status);
    }

    private User getDetective(Long detectiveId) {
        if (detectiveId == null) {
            throw new ValidationException("A detective must be assigned.");
        }
        User detective = userRepository.findById(detectiveId)
                .orElseThrow(() -> new ResourceNotFoundException("Detective not found"));
        if (detective.getRole() != Role.DETECTIVE || !detective.isEnabled()) {
            throw new ValidationException("The selected user is not an active detective.");
        }
        return detective;
    }

    private void updateReportAssignment(CrimeReport report, User detective, LocalDateTime now) {
        report.setStatus(CrimeReport.ReportStatus.ASSIGNED);
        report.setAssignedOfficer(detective);
        report.setAssignedAt(now);
        crimeReportRepository.save(report);
    }

    private void validateCaseRequest(CaseRequest request) {
        if (request == null) {
            throw new ValidationException("Case details are required.");
        }
        if (request.getTitle() == null || request.getTitle().isBlank()) {
            throw new ValidationException("Case title is required.");
        }
        if (request.getDescription() == null || request.getDescription().isBlank()) {
            throw new ValidationException("Case description is required.");
        }
        if (request.getLocation() == null || request.getLocation().isBlank()) {
            throw new ValidationException("Case location is required.");
        }
        if (request.getCaseType() == null || request.getCaseType().isBlank()) {
            throw new ValidationException("Case type is required.");
        }
        if (request.getAssignedDetectiveId() == null) {
            throw new ValidationException("A detective must be assigned.");
        }
    }

    private LocalDateTime parseIncidentDate(String value) {
        if (value == null || value.isBlank()) {
            return null;
        }
        try {
            return value.contains("T")
                    ? LocalDateTime.parse(value)
                    : LocalDate.parse(value).atStartOfDay();
        } catch (DateTimeParseException e) {
            throw new ValidationException("Incident date must be an ISO date or date-time.");
        }
    }

    private <T extends Enum<T>> T parseEnum(String value, Class<T> enumType, String message) {
        try {
            return Enum.valueOf(enumType, value.trim().replace(' ', '_').toUpperCase(Locale.ROOT));
        } catch (IllegalArgumentException e) {
            throw new ValidationException(message);
        }
    }
}

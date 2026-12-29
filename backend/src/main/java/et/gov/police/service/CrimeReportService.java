package et.gov.police.service;

import et.gov.police.dto.CrimeReportRequest;
import et.gov.police.exception.ResourceNotFoundException;
import et.gov.police.exception.ValidationException;
import et.gov.police.model.CrimeReport;
import et.gov.police.model.User;
import et.gov.police.repository.CrimeReportRepository;
import et.gov.police.repository.UserRepository;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;
import java.util.Locale;
import java.util.UUID;

@Service
@Transactional
public class CrimeReportService {
    private final CrimeReportRepository crimeReportRepository;
    private final UserRepository userRepository;
    private final EmailService emailService;
    private final CrimeDescriptionValidator descriptionValidator;
    private final HossanaBoundaryValidator boundaryValidator;

    public CrimeReportService(
            CrimeReportRepository crimeReportRepository,
            UserRepository userRepository,
            EmailService emailService,
            CrimeDescriptionValidator descriptionValidator,
            HossanaBoundaryValidator boundaryValidator) {
        this.crimeReportRepository = crimeReportRepository;
        this.userRepository = userRepository;
        this.emailService = emailService;
        this.descriptionValidator = descriptionValidator;
        this.boundaryValidator = boundaryValidator;
    }

    @Transactional(readOnly = true)
    public List<CrimeReport> getAllReports() {
        return crimeReportRepository.findAllByOrderBySubmittedAtDesc();
    }

    @Transactional(readOnly = true)
    public boolean isLocationBoundaryConfigured() {
        return boundaryValidator.isConfigured();
    }

    @Transactional(readOnly = true)
    public List<CrimeReport> getAllReportsList() {
        return getAllReports();
    }

    @Transactional(readOnly = true)
    public Page<CrimeReport> getAllReports(
            int page,
            int limit,
            Optional<String> status,
            Optional<String> crimeType,
            Optional<String> sortBy) {
        if (page < 0 || limit < 1) {
            throw new ValidationException("Page must be non-negative and limit must be positive.");
        }
        String sortField = sortBy.filter(s -> s.equals("submittedAt") || s.equals("incidentDate"))
                .orElse("submittedAt");
        Pageable pageable = PageRequest.of(page, limit, Sort.by(sortField).descending());
        String type = crimeType.filter(s -> !s.isBlank()).orElse(null);
        CrimeReport.ReportStatus reportStatus = status.filter(s -> !s.isBlank())
                .map(s -> parseStatus(s))
                .orElse(null);

        if (reportStatus != null && type != null) {
            return crimeReportRepository.findByStatusAndCrimeTypeContainingIgnoreCase(reportStatus, type, pageable);
        }
        if (reportStatus != null) {
            return crimeReportRepository.findByStatus(reportStatus, pageable);
        }
        if (type != null) {
            return crimeReportRepository.findByCrimeTypeContainingIgnoreCase(type, pageable);
        }
        return crimeReportRepository.findAll(pageable);
    }

    @Transactional(readOnly = true)
    public CrimeReport getReportById(Long id) {
        return crimeReportRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Crime report not found with ID: " + id));
    }

    public CrimeReport submitReport(CrimeReportRequest request) {
        return submitReport(request, null);
    }

    public CrimeReport submitReport(CrimeReportRequest request, User submittedBy) {
        validateCrimeReportRequest(request);
        CrimeReport report = new CrimeReport();
        applyRequest(report, request, submittedBy);
        report.setSubmittedBy(submittedBy);
        report.setCitizenNumber(submittedBy == null ? null : submittedBy.getCitizenNumber());
        report.setStatus(CrimeReport.ReportStatus.PENDING);
        report.setSubmittedAt(LocalDateTime.now());
        report.setCaseNumber("RPT-" + LocalDateTime.now().getYear() + "-"
                + UUID.randomUUID().toString().substring(0, 8).toUpperCase(Locale.ROOT));
        CrimeReport saved = crimeReportRepository.save(report);
        sendStatusNotification(
                saved,
                "Crime report received",
                "Your report " + saved.getCaseNumber() + " was received and is pending review.");
        return saved;
    }

    public CrimeReport createReport(CrimeReportRequest request) {
        return submitReport(request);
    }

    public CrimeReport updateReport(Long id, CrimeReportRequest request) {
        validateCrimeReportRequest(request);
        CrimeReport report = getReportById(id);
        applyRequest(report, request, null);
        return crimeReportRepository.save(report);
    }

    public void deleteReport(Long id) {
        crimeReportRepository.delete(getReportById(id));
    }

    public CrimeReport submitReport(Long id) {
        CrimeReport report = getReportById(id);
        report.setStatus(CrimeReport.ReportStatus.PENDING);
        report.setSubmittedAt(LocalDateTime.now());
        return crimeReportRepository.save(report);
    }

    public CrimeReport approveReport(Long id) {
        return approveReport(id, null);
    }

    public CrimeReport approveReport(Long id, String notes) {
        CrimeReport report = getReportById(id);
        if (report.getStatus() != CrimeReport.ReportStatus.UNDER_REVIEW) {
            throw new ValidationException("Only reports reviewed by Preventive can be approved for assignment.");
        }
        report.setStatus(CrimeReport.ReportStatus.UNDER_REVIEW);
        if (notes != null) {
            report.setOfficerNotes(notes);
        }
        CrimeReport saved = crimeReportRepository.save(report);
        sendStatusNotification(saved, "Crime report update",
                "Your report " + saved.getCaseNumber() + " is now under review.");
        return saved;
    }

    public CrimeReport rejectReport(Long id, String reason) {
        CrimeReport report = getReportById(id);
        if (report.getStatus() != CrimeReport.ReportStatus.UNDER_REVIEW) {
            throw new ValidationException("Only reports reviewed by Preventive can be rejected by the Police Head.");
        }
        report.setStatus(CrimeReport.ReportStatus.REJECTED);
        report.setOfficerNotes(reason);
        CrimeReport saved = crimeReportRepository.save(report);
        sendStatusNotification(saved, "Crime report update",
                "Your report " + saved.getCaseNumber() + " was rejected."
                        + (reason == null || reason.isBlank() ? "" : " Reason: " + reason));
        return saved;
    }

    public CrimeReport assignOfficer(Long reportId, Long officerId) {
        CrimeReport report = getReportById(reportId);
        if (report.getStatus() != CrimeReport.ReportStatus.UNDER_REVIEW) {
            throw new ValidationException("Preventive must review the crime report before it can be assigned.");
        }
        User officer = userRepository.findById(officerId)
                .orElseThrow(() -> new ResourceNotFoundException("Officer not found"));
        if (officer.getRole() != et.gov.police.model.Role.DETECTIVE || !officer.isEnabled()) {
            throw new ValidationException("The selected user is not an active detective.");
        }
        report.setAssignedOfficer(officer);
        report.setAssignedAt(LocalDateTime.now());
        report.setStatus(CrimeReport.ReportStatus.ASSIGNED);
        CrimeReport saved = crimeReportRepository.save(report);
        sendStatusNotification(saved, "Crime report update",
                "Your report " + saved.getCaseNumber() + " was assigned to Detective "
                        + officer.getFullName() + ".");
        return saved;
    }

    public CrimeReport updateStatus(Long id, CrimeReport.ReportStatus status, String notes, User updatedBy) {
        if (updatedBy == null || !updatedBy.isEnabled()) {
            throw new ValidationException("An active Preventive Officer or Police Head is required.");
        }
        if (updatedBy.getRole() == et.gov.police.model.Role.PREVENTIVE) {
            if (status != CrimeReport.ReportStatus.UNDER_REVIEW
                    && status != CrimeReport.ReportStatus.REJECTED) {
                throw new ValidationException("Preventive officers can only review or reject new crime reports.");
            }
            CrimeReport report = getReportById(id);
            if (report.getStatus() != CrimeReport.ReportStatus.PENDING) {
                throw new ValidationException("Only pending crime reports can be reviewed by Preventive.");
            }
            report.setStatus(status);
            if (notes != null) report.setOfficerNotes(notes.trim());
            CrimeReport saved = crimeReportRepository.save(report);
            sendStatusNotification(saved, "Crime report update",
                    status == CrimeReport.ReportStatus.REJECTED
                            ? "Your report " + saved.getCaseNumber() + " was rejected."
                            : "Your report " + saved.getCaseNumber() + " was reviewed and sent to the Police Head.");
            return saved;
        }
        if (updatedBy.getRole() != et.gov.police.model.Role.POLICE_HEAD) {
            throw new ValidationException("Only Preventive officers or the Police Head can update this report.");
        }
        CrimeReport report = getReportById(id);
        if (report.getStatus() == CrimeReport.ReportStatus.PENDING) {
            throw new ValidationException("Preventive must review the crime report before the Police Head can update it.");
        }
        report.setStatus(status);
        if (notes != null) {
            report.setOfficerNotes(notes);
        }
        CrimeReport saved = crimeReportRepository.save(report);
        sendStatusNotification(saved, "Crime report update",
                "Your report " + saved.getCaseNumber() + " status is now " + status.name().replace("_", " ") + ".");
        return saved;
    }

    @Transactional(readOnly = true)
    public List<CrimeReport> getReportsByStatus(CrimeReport.ReportStatus status) {
        return crimeReportRepository.findByStatusOrderBySubmittedAtDesc(status);
    }

    @Transactional(readOnly = true)
    public List<CrimeReport> getOfficerReports(Long officerId) {
        User officer = userRepository.findById(officerId)
                .orElseThrow(() -> new ResourceNotFoundException("Officer not found"));
        return crimeReportRepository.findByAssignedOfficerOrderBySubmittedAtDesc(officer);
    }

    @Transactional(readOnly = true)
    public List<CrimeReport> getReportsByOfficer(User officer) {
        return crimeReportRepository.findByAssignedOfficerOrderBySubmittedAtDesc(officer);
    }

    @Transactional(readOnly = true)
    public Long countByStatus(CrimeReport.ReportStatus status) {
        return crimeReportRepository.countByStatus(status);
    }

    private void sendStatusNotification(CrimeReport report, String title, String details) {
        if (report.getReporterEmail() == null || report.getReporterEmail().isBlank()) return;
        emailService.sendNotificationEmail(
                report.getReporterEmail(),
                report.getReporterName(),
                title + " - " + report.getCaseNumber(),
                title,
                details);
    }

    private void applyRequest(CrimeReport report, CrimeReportRequest request, User submittedBy) {
        report.setReporterName(submittedBy == null || isBlank(submittedBy.getFullName())
                ? "Unlinked Citizen" : submittedBy.getFullName());
        report.setReporterPhone(submittedBy == null ? "" : nullSafe(submittedBy.getPhone(), ""));
        report.setReporterEmail(submittedBy == null ? null : blankToNull(submittedBy.getEmail()));
        report.setReporterAddress("WITHHELD");
        report.setCrimeType(request.getCrimeType().trim());
        report.setIncidentLocation(request.getIncidentLocation().trim());
        CrimeDescriptionValidator.Result description =
                descriptionValidator.validate(request.getDescription());
        report.setDescription(description.normalized());
        report.setDescriptionNeedsReview(description.requiresReview());
        report.setIncidentDate(request.getIncidentDate());
        report.setSuspectDescription(blankToNull(request.getSuspectDescription()));
        report.setIsUrgent(Boolean.TRUE.equals(request.getIsUrgent()));
        if (request.getEvidenceImages() != null) {
            report.setEvidenceImages(CitizenEvidenceImageValidator.validateAndMap(request.getEvidenceImages()));
        }
    }

    private void validateCrimeReportRequest(CrimeReportRequest request) {
        if (request == null) {
            throw new ValidationException("Crime report details are required.");
        }
        if (isBlank(request.getCrimeType())) {
            throw new ValidationException("Crime type is required.");
        }
        CrimeDescriptionValidator.Result description = descriptionValidator.validate(request.getDescription());
        if (!description.valid()) {
            throw new ValidationException(description.error());
        }
        if (isBlank(request.getIncidentLocation())) {
            throw new ValidationException("Incident location is required.");
        }
        if (request.getIncidentDate() == null) {
            throw new ValidationException("Incident date is required.");
        }
        if (request.getIncidentDate().isAfter(LocalDateTime.now())) {
            throw new ValidationException("Incident date cannot be in the future.");
        }
    }

    private CrimeReport.ReportStatus parseStatus(String value) {
        try {
            return CrimeReport.ReportStatus.valueOf(value.trim().toUpperCase());
        } catch (IllegalArgumentException e) {
            throw new ValidationException("Invalid crime report status.");
        }
    }

    private boolean isBlank(String value) {
        return value == null || value.isBlank();
    }

    private String nullSafe(String value, String fallback) {
        return isBlank(value) ? fallback : value.trim();
    }

    private String blankToNull(String value) {
        return isBlank(value) ? null : value.trim();
    }
}

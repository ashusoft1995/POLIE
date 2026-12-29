package et.gov.police.service;

import et.gov.police.dto.TrafficReportRequest;
import et.gov.police.model.TrafficReport;
import et.gov.police.model.Role;
import et.gov.police.model.User;
import et.gov.police.repository.TrafficReportRepository;
import et.gov.police.repository.UserRepository;
import et.gov.police.exception.ResourceNotFoundException;
import et.gov.police.exception.ValidationException;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Objects;

@Slf4j
@Service
@Transactional
public class TrafficReportService {

    @Autowired
    private TrafficReportRepository trafficReportRepository;
    @Autowired
    private UserRepository userRepository;
    @Autowired
    private EmailService emailService;

    /** POST /api/traffic-reports */
    public TrafficReport submitReport(TrafficReportRequest request) {
        return submitReport(request, null);
    }

    public TrafficReport submitReport(TrafficReportRequest request, User submittedBy) {
        return createReport(request, submittedBy);
    }

    /** GET /api/traffic-reports */
    public List<TrafficReport> getAllReports() {
        return trafficReportRepository.findAll(Sort.by("submittedAt").descending());
    }

    public TrafficReport getReportById(Long id) {
        return trafficReportRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Traffic report not found: " + id));
    }

    public TrafficReport createReport(TrafficReportRequest request) {
        return createReport(request, null);
    }

    public TrafficReport createReport(TrafficReportRequest request, User submittedBy) {
        validateCitizenSubmission(request);
        log.info("Saving traffic report");

        TrafficReport r = new TrafficReport();
        r.setReporterName(submittedBy == null ? "Unlinked Citizen" : nullSafe(submittedBy.getFullName(), "Citizen"));
        r.setReporterPhone(submittedBy == null ? "" : nullSafe(submittedBy.getPhone(), ""));
        r.setReporterEmail(submittedBy == null ? null : submittedBy.getEmail());
        r.setIncidentType(request.getIncidentType().trim());
        r.setDescription(request.getDescription().trim());
        r.setLocation(request.getLocation().trim());
        r.setIncidentDate(request.getIncidentDate());
        r.setVehiclePlateNumber(request.getVehiclePlateNumber());
        r.setVehicleType(request.getVehicleType());
        r.setVehicleColor(request.getVehicleColor());
        r.setDriverDescription(request.getDriverDescription().trim());
        r.setInjuredCount(request.getInjuredCount() != null ? request.getInjuredCount() : 0);
        r.setFatalitiesCount(request.getFatalitiesCount() != null ? request.getFatalitiesCount() : 0);
        r.setPoliceNotified(request.getPoliceNotified() != null ? request.getPoliceNotified() : false);
        r.setSubmittedBy(submittedBy);
        r.setCitizenNumber(submittedBy == null ? null : submittedBy.getCitizenNumber());
        r.setEvidenceImages(CitizenEvidenceImageValidator.validateAndMap(request.getEvidenceImages()));
        r.setStatus(TrafficReport.ReportStatus.PENDING);
        r.setSubmittedAt(LocalDateTime.now());
        r.setReportNumber("TRF-" + LocalDateTime.now().getYear() + "-"
            + String.format("%03d", (int)(Math.random() * 900) + 100));

        TrafficReport saved = trafficReportRepository.save(r);
        log.info("Traffic report saved — id: {}, reportNumber: {}", saved.getId(), saved.getReportNumber());
        notifyReporter(saved, "Traffic report received",
                "Your report " + saved.getReportNumber() + " was received and is pending review.");
        return saved;
    }

    private void validateCitizenSubmission(TrafficReportRequest request) {
        if (request == null
                || isBlank(request.getIncidentType())
                || isBlank(request.getDescription())
                || request.getDescription().trim().length() < 30
                || isBlank(request.getLocation())
                || request.getIncidentDate() == null
                || isBlank(request.getDriverDescription())) {
            throw new ValidationException(
                    "Incident type, a 30-character description, location, incident date, and driver description are required.");
        }
    }

    public List<TrafficReport> getReportsByStatus(TrafficReport.ReportStatus status) {
        if (status == null) return getAllReports();
        return trafficReportRepository.findByStatusOrderBySubmittedAtDesc(status);
    }

    public TrafficReport assignOfficer(Long id, Long officerId, User assignedBy) {
        if (assignedBy == null || !assignedBy.isEnabled()
                || !canManageReports(assignedBy.getRole())) {
            throw new ValidationException(
                    "An active Traffic Officer, Police Head, or System Admin is required to assign reports.");
        }
        TrafficReport r = getReportById(id);
        if (r.getStatus() != TrafficReport.ReportStatus.UNDER_REVIEW) {
            throw new ValidationException("Only traffic reports reviewed by Preventive can be assigned.");
        }
        User officer = userRepository.findById(officerId)
                .orElseThrow(() -> new ResourceNotFoundException("Traffic officer not found."));
        if (officer.getRole() != Role.TRAFFIC || !officer.isEnabled()) {
            throw new ValidationException("The selected user is not an active Traffic Officer.");
        }
        r.setAssignedOfficer(officer);
        r.setAssignedAt(LocalDateTime.now());
        r.setStatus(TrafficReport.ReportStatus.ASSIGNED);
        TrafficReport saved = trafficReportRepository.save(r);
        notifyReporter(saved, "Traffic report update",
                "Your report " + saved.getReportNumber() + " was assigned to Traffic Officer "
                        + officer.getFullName() + ".");
        return saved;
    }

    public TrafficReport updateStatus(
            Long id, TrafficReport.ReportStatus status, String notes, User updatedBy) {
        if (status == null) {
            throw new ValidationException("A valid traffic report status is required.");
        }
        if (updatedBy == null || !updatedBy.isEnabled()) {
            throw new ValidationException("An active Preventive Officer, Traffic Officer, Police Head, or System Admin is required.");
        }
        TrafficReport r = getReportById(id);
        if (updatedBy.getRole() == Role.PREVENTIVE) {
            if (r.getStatus() != TrafficReport.ReportStatus.PENDING
                    || status != TrafficReport.ReportStatus.UNDER_REVIEW) {
                throw new ValidationException("Preventive can only forward pending citizen traffic reports for Police Head review.");
            }
            r.setStatus(status);
            if (notes != null) r.setOfficerNotes(notes.trim());
            TrafficReport saved = trafficReportRepository.save(r);
            notifyReporter(saved, "Traffic report update",
                    "Your report " + saved.getReportNumber() + " was reviewed and sent to the Police Head.");
            return saved;
        }
        if (!canManageReports(updatedBy.getRole())) {
            throw new ValidationException("An active Traffic Officer, Police Head, or System Admin is required.");
        }
        if (r.getStatus() == TrafficReport.ReportStatus.PENDING
                && status != TrafficReport.ReportStatus.PENDING) {
            throw new ValidationException("Preventive must review the traffic report before it can be updated.");
        }
        if (updatedBy.getRole() == Role.TRAFFIC
                && (r.getAssignedOfficer() == null
                || !Objects.equals(r.getAssignedOfficer().getId(), updatedBy.getId()))) {
            throw new ValidationException("Only the assigned Traffic Officer can update this report.");
        }
        boolean statusChanged = r.getStatus() != status;
        r.setStatus(status);
        if (notes != null) r.setOfficerNotes(notes.trim());
        TrafficReport saved = trafficReportRepository.save(r);
        if (statusChanged) {
            notifyReporter(saved, "Traffic report update",
                    "Your report " + saved.getReportNumber() + " status is "
                            + status.name().replace("_", " ") + ".");
        }
        return saved;
    }

    public List<TrafficReport> getOfficerReports(Long officerId, User requestedBy) {
        if (requestedBy == null || !requestedBy.isEnabled()
                || !canManageReports(requestedBy.getRole())) {
            throw new ValidationException("An active Traffic Officer, Police Head, or System Admin is required.");
        }
        if (requestedBy.getRole() == Role.TRAFFIC
                && !Objects.equals(requestedBy.getId(), officerId)) {
            throw new ValidationException("Traffic Officers can only view reports assigned to themselves.");
        }
        User officer = userRepository.findById(officerId)
                .orElseThrow(() -> new ResourceNotFoundException("Traffic officer not found."));
        if (officer.getRole() != Role.TRAFFIC || !officer.isEnabled()) {
            throw new ValidationException("The selected user is not an active Traffic Officer.");
        }
        return trafficReportRepository.findByAssignedOfficerOrderBySubmittedAtDesc(officer);
    }

    private boolean canManageReports(Role role) {
        return role == Role.TRAFFIC || role == Role.POLICE_HEAD || role == Role.SYSTEM_ADMIN;
    }

    private void notifyReporter(TrafficReport report, String title, String details) {
        if (emailService != null && report.getReporterEmail() != null && !report.getReporterEmail().isBlank()) {
            emailService.sendNotificationEmail(
                    report.getReporterEmail(), report.getReporterName(), title,
                    title, details);
        }
    }

    private String nullSafe(String value, String fallback) {
        return (value != null && !value.trim().isEmpty()) ? value.trim() : fallback;
    }

    private boolean isBlank(String value) {
        return value == null || value.isBlank();
    }
}

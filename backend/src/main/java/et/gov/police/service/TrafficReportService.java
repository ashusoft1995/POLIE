package et.gov.police.service;

import et.gov.police.dto.TrafficReportRequest;
import et.gov.police.model.TrafficReport;
import et.gov.police.model.User;
import et.gov.police.repository.TrafficReportRepository;
import et.gov.police.exception.ResourceNotFoundException;
import et.gov.police.exception.ValidationException;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;

@Slf4j
@Service
@Transactional
public class TrafficReportService {

    @Autowired
    private TrafficReportRepository trafficReportRepository;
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

    public TrafficReport assignOfficer(Long id, Long officerId) {
        TrafficReport r = getReportById(id);
        r.setAssignedAt(LocalDateTime.now());
        return trafficReportRepository.save(r);
    }

    public TrafficReport updateStatus(Long id, TrafficReport.ReportStatus status, String notes) {
        TrafficReport r = getReportById(id);
        r.setStatus(status);
        if (notes != null) r.setOfficerNotes(notes);
        TrafficReport saved = trafficReportRepository.save(r);
        notifyReporter(saved, "Traffic report update",
                "Your report " + saved.getReportNumber() + " status is " + status.name().replace("_", " ") + ".");
        return saved;
    }

    public List<TrafficReport> getOfficerReports(Long officerId) {
        return trafficReportRepository.findAll(Sort.by("submittedAt").descending());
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

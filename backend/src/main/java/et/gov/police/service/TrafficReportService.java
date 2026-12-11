package et.gov.police.service;

import et.gov.police.dto.TrafficReportRequest;
import et.gov.police.model.TrafficReport;
import et.gov.police.repository.TrafficReportRepository;
import et.gov.police.exception.ResourceNotFoundException;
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

    /** POST /api/traffic-reports */
    public TrafficReport submitReport(TrafficReportRequest request) {
        return createReport(request);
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
        log.info("Saving traffic report from: {}", request.getReporterName());

        TrafficReport r = new TrafficReport();
        r.setReporterName(nullSafe(request.getReporterName(), "Unknown"));
        r.setReporterPhone(nullSafe(request.getReporterPhone(), ""));
        r.setReporterEmail(request.getReporterEmail());
        r.setIncidentType(nullSafe(request.getIncidentType(), "OTHER"));
        r.setDescription(nullSafe(request.getDescription(), "-"));
        r.setLocation(nullSafe(request.getLocation(), "Unknown"));
        r.setIncidentDate(request.getIncidentDate() != null ? request.getIncidentDate() : LocalDateTime.now());
        r.setVehiclePlateNumber(request.getVehiclePlateNumber());
        r.setVehicleType(request.getVehicleType());
        r.setVehicleColor(request.getVehicleColor());
        r.setInjuredCount(request.getInjuredCount() != null ? request.getInjuredCount() : 0);
        r.setFatalitiesCount(request.getFatalitiesCount() != null ? request.getFatalitiesCount() : 0);
        r.setPoliceNotified(request.getPoliceNotified() != null ? request.getPoliceNotified() : false);
        r.setStatus(TrafficReport.ReportStatus.PENDING);
        r.setSubmittedAt(LocalDateTime.now());
        r.setReportNumber("TRF-" + LocalDateTime.now().getYear() + "-"
            + String.format("%03d", (int)(Math.random() * 900) + 100));

        TrafficReport saved = trafficReportRepository.save(r);
        log.info("Traffic report saved — id: {}, reportNumber: {}", saved.getId(), saved.getReportNumber());
        return saved;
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
        return trafficReportRepository.save(r);
    }

    public List<TrafficReport> getOfficerReports(Long officerId) {
        return trafficReportRepository.findAll(Sort.by("submittedAt").descending());
    }

    private String nullSafe(String value, String fallback) {
        return (value != null && !value.trim().isEmpty()) ? value.trim() : fallback;
    }
}

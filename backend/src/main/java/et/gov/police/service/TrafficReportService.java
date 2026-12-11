package et.gov.police.service;

import et.gov.police.dto.TrafficReportRequest;
import et.gov.police.model.TrafficReport;
import et.gov.police.model.User;
import et.gov.police.repository.TrafficReportRepository;
import et.gov.police.exception.ResourceNotFoundException;
import et.gov.police.exception.ValidationException;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

/**
 * Service for Traffic Report management
 */
@Slf4j
@Service
@Transactional
public class TrafficReportService {

    @Autowired
    private TrafficReportRepository trafficReportRepository;

    public List<TrafficReport> getAllReports() {
        return trafficReportRepository.findAll(Sort.by("submittedAt").descending());
    }

    public TrafficReport submitReport(TrafficReportRequest request) {
        return createReport(request);
    }

    public Page<TrafficReport> getAllReports(int page, int limit, Optional<String> status) {
        log.info("Fetching traffic reports - page: {}, limit: {}", page, limit);
        Sort sort = Sort.by("createdAt").descending();
        Pageable pageable = PageRequest.of(page, limit, sort);
        return trafficReportRepository.findAll(pageable);
    }

    public TrafficReport getReportById(Long id) {
        log.info("Fetching traffic report - id: {}", id);
        return trafficReportRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException("Traffic report not found with ID: " + id));
    }

    public TrafficReport createReport(TrafficReportRequest request) {
        log.info("Creating traffic report - reporter: {}", request.getReporterName());
        validateTrafficRequest(request);

        TrafficReport report = new TrafficReport();
        report.setReporterName(request.getReporterName());
        report.setReporterPhone(request.getReporterPhone());
        report.setReporterEmail(request.getReporterEmail());
        report.setVehiclePlateNumber(request.getVehiclePlateNumber());
        report.setVehicleType(request.getVehicleType());
        report.setVehicleColor(request.getVehicleColor());
        report.setIncidentType(request.getIncidentType());
        report.setLocation(request.getLocation());
        report.setIncidentDate(request.getIncidentDate() != null ? request.getIncidentDate() : LocalDateTime.now());
        report.setDescription(request.getDescription());
        report.setInjuredCount(request.getInjuredCount() != null ? request.getInjuredCount() : 0);
        report.setFatalitiesCount(request.getFatalitiesCount() != null ? request.getFatalitiesCount() : 0);
        report.setPoliceNotified(request.getPoliceNotified() != null ? request.getPoliceNotified() : false);
        report.setStatus(TrafficReport.ReportStatus.PENDING);
        report.setSubmittedAt(LocalDateTime.now());

        // Generate report number
        String reportNumber = "TRF-" + LocalDateTime.now().getYear() + "-"
            + String.format("%03d", (int)(Math.random() * 900) + 100);
        report.setReportNumber(reportNumber);

        TrafficReport saved = trafficReportRepository.save(report);
        log.info("Traffic report saved - id: {}, reportNumber: {}", saved.getId(), saved.getReportNumber());
        return saved;
    }

    public TrafficReport updateReport(Long id, TrafficReportRequest request) {
        log.info("Updating traffic report - id: {}", id);
        TrafficReport report = getReportById(id);
        if (request.getReporterName() != null) report.setReporterName(request.getReporterName());
        if (request.getReporterPhone() != null) report.setReporterPhone(request.getReporterPhone());
        if (request.getVehiclePlateNumber() != null) report.setVehiclePlateNumber(request.getVehiclePlateNumber());
        if (request.getDescription() != null) report.setDescription(request.getDescription());
        return trafficReportRepository.save(report);
    }

    public void deleteReport(Long id) {
        log.info("Deleting traffic report - id: {}", id);
        TrafficReport report = getReportById(id);
        trafficReportRepository.delete(report);
    }

    public List<TrafficReport> getReportsByStatus(TrafficReport.ReportStatus status) {
        log.info("Fetching traffic reports by status - status: {}", status);
        if (status == null) {
            return trafficReportRepository.findAll(Sort.by("submittedAt").descending());
        }
        return trafficReportRepository.findByStatusOrderBySubmittedAtDesc(status);
    }

    private void validateTrafficRequest(TrafficReportRequest request) {
        if (request.getReporterName() == null || request.getReporterName().trim().isEmpty()) {
            throw new ValidationException("Reporter name is required");
        }
        
        if (request.getReporterPhone() == null || !request.getReporterPhone().matches("^(09|07)\\d{8}$")) {
            throw new ValidationException("Phone must be 09/07 followed by 8 digits");
        }
    }
}

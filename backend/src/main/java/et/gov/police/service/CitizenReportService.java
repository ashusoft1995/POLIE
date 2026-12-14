package et.gov.police.service;

import et.gov.police.dto.CitizenReportStatusResponse;
import et.gov.police.model.Role;
import et.gov.police.model.User;
import et.gov.police.repository.CrimeReportRepository;
import et.gov.police.repository.MissingPersonRepository;
import et.gov.police.repository.NominationRepository;
import et.gov.police.repository.TrafficReportRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.ArrayList;
import java.util.Comparator;
import java.util.List;

@Service
@Transactional(readOnly = true)
public class CitizenReportService {
    private final CrimeReportRepository crimeReportRepository;
    private final TrafficReportRepository trafficReportRepository;
    private final MissingPersonRepository missingPersonRepository;
    private final NominationRepository nominationRepository;

    public CitizenReportService(
            CrimeReportRepository crimeReportRepository,
            TrafficReportRepository trafficReportRepository,
            MissingPersonRepository missingPersonRepository,
            NominationRepository nominationRepository) {
        this.crimeReportRepository = crimeReportRepository;
        this.trafficReportRepository = trafficReportRepository;
        this.missingPersonRepository = missingPersonRepository;
        this.nominationRepository = nominationRepository;
    }

    public List<CitizenReportStatusResponse> getReportsFor(User citizen) {
        if (citizen == null || citizen.getId() == null || citizen.getRole() != Role.CITIZEN) {
            throw new IllegalArgumentException("An authenticated citizen account is required.");
        }

        List<CitizenReportStatusResponse> reports = new ArrayList<>();
        crimeReportRepository.findBySubmittedByOrderBySubmittedAtDesc(citizen).forEach(report ->
                reports.add(new CitizenReportStatusResponse(
                        report.getCaseNumber(), "Crime report", report.getStatus().name(), report.getSubmittedAt())));
        trafficReportRepository.findBySubmittedByOrderBySubmittedAtDesc(citizen).forEach(report ->
                reports.add(new CitizenReportStatusResponse(
                        report.getReportNumber(), "Traffic incident", report.getStatus().name(), report.getSubmittedAt())));
        missingPersonRepository.findBySubmittedByOrderByReportedAtDesc(citizen).forEach(report ->
                reports.add(new CitizenReportStatusResponse(
                        report.getCaseNumber(), "Missing person report", report.getStatus().name(), report.getReportedAt())));
        nominationRepository.findBySubmittedByOrderBySubmittedAtDesc(citizen).forEach(report ->
                reports.add(new CitizenReportStatusResponse(
                        report.getNominationNumber(), "Officer nomination", report.getStatus().name(), report.getSubmittedAt())));

        reports.sort(Comparator.comparing(CitizenReportStatusResponse::submittedAt).reversed());
        return reports;
    }
}

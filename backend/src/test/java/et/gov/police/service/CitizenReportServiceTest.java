package et.gov.police.service;

import et.gov.police.dto.CitizenReportStatusResponse;
import et.gov.police.model.CrimeReport;
import et.gov.police.model.MissingPerson;
import et.gov.police.model.Nomination;
import et.gov.police.model.Role;
import et.gov.police.model.TrafficReport;
import et.gov.police.model.User;
import et.gov.police.repository.CrimeReportRepository;
import et.gov.police.repository.MissingPersonRepository;
import et.gov.police.repository.NominationRepository;
import et.gov.police.repository.TrafficReportRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.LocalDateTime;
import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class CitizenReportServiceTest {
    @Mock
    private CrimeReportRepository crimeReportRepository;
    @Mock
    private TrafficReportRepository trafficReportRepository;
    @Mock
    private MissingPersonRepository missingPersonRepository;
    @Mock
    private NominationRepository nominationRepository;

    private CitizenReportService citizenReportService;

    @BeforeEach
    void setUp() {
        citizenReportService = new CitizenReportService(
                crimeReportRepository, trafficReportRepository, missingPersonRepository, nominationRepository);
    }

    @Test
    void returnsOnlyMinimalStatusesForCitizenAndSortsAcrossReportTypes() {
        User citizen = new User();
        citizen.setId(7L);
        citizen.setRole(Role.CITIZEN);

        CrimeReport crimeReport = new CrimeReport();
        crimeReport.setCaseNumber("CR-1");
        crimeReport.setSubmittedAt(LocalDateTime.of(2025, 1, 1, 10, 0));
        TrafficReport trafficReport = new TrafficReport();
        trafficReport.setReportNumber("TR-1");
        trafficReport.setSubmittedAt(LocalDateTime.of(2025, 1, 3, 10, 0));
        MissingPerson missingPerson = new MissingPerson();
        missingPerson.setCaseNumber("MP-1");
        missingPerson.setReportedAt(LocalDateTime.of(2025, 1, 2, 10, 0));
        Nomination nomination = new Nomination();
        nomination.setNominationNumber("NO-1");
        nomination.setSubmittedAt(LocalDateTime.of(2025, 1, 4, 10, 0));

        when(crimeReportRepository.findBySubmittedByOrderBySubmittedAtDesc(citizen))
                .thenReturn(List.of(crimeReport));
        when(trafficReportRepository.findBySubmittedByOrderBySubmittedAtDesc(citizen))
                .thenReturn(List.of(trafficReport));
        when(missingPersonRepository.findBySubmittedByOrderByReportedAtDesc(citizen))
                .thenReturn(List.of(missingPerson));
        when(nominationRepository.findBySubmittedByOrderBySubmittedAtDesc(citizen))
                .thenReturn(List.of(nomination));

        List<CitizenReportStatusResponse> reports = citizenReportService.getReportsFor(citizen);

        assertEquals(List.of("NO-1", "TR-1", "MP-1", "CR-1"),
                reports.stream().map(CitizenReportStatusResponse::referenceNumber).toList());
        assertEquals(List.of("Officer nomination", "Traffic incident", "Missing person report", "Crime report"),
                reports.stream().map(CitizenReportStatusResponse::type).toList());
        assertEquals(List.of("PENDING", "PENDING", "ACTIVE", "PENDING"),
                reports.stream().map(CitizenReportStatusResponse::status).toList());
        verify(crimeReportRepository).findBySubmittedByOrderBySubmittedAtDesc(citizen);
        verify(trafficReportRepository).findBySubmittedByOrderBySubmittedAtDesc(citizen);
        verify(missingPersonRepository).findBySubmittedByOrderByReportedAtDesc(citizen);
        verify(nominationRepository).findBySubmittedByOrderBySubmittedAtDesc(citizen);
    }

    @Test
    void rejectsMissingCitizenAccount() {
        assertThrows(IllegalArgumentException.class, () -> citizenReportService.getReportsFor(null));
    }
}

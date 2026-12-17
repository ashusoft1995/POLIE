package et.gov.police.service;

import et.gov.police.dto.CriminalRecordRequest;
import et.gov.police.dto.CriminalRecordResponse;
import et.gov.police.exception.ResourceNotFoundException;
import et.gov.police.exception.ValidationException;
import et.gov.police.model.CriminalRecord;
import et.gov.police.model.User;
import et.gov.police.repository.CriminalRecordRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Locale;

@Service
@Transactional
public class CriminalRecordService {
    private final CriminalRecordRepository repository;

    public CriminalRecordService(CriminalRecordRepository repository) {
        this.repository = repository;
    }

    @Transactional(readOnly = true)
    public List<CriminalRecordResponse> getAll() {
        return repository.findAllByOrderByCreatedAtDesc().stream()
                .map(CriminalRecordResponse::from)
                .toList();
    }

    public CriminalRecordResponse create(CriminalRecordRequest request, User registeredBy) {
        CriminalRecord record = new CriminalRecord();
        apply(record, request);
        record.setRegisteredBy(registeredBy);
        return CriminalRecordResponse.from(repository.save(record));
    }

    public CriminalRecordResponse update(Long id, CriminalRecordRequest request) {
        CriminalRecord record = repository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Criminal record not found."));
        apply(record, request);
        return CriminalRecordResponse.from(repository.save(record));
    }

    private void apply(CriminalRecord record, CriminalRecordRequest request) {
        if (request == null || request.fullName() == null || request.fullName().isBlank()) {
            throw new ValidationException("Full name is required.");
        }
        if (request.offence() == null || request.offence().isBlank()) {
            throw new ValidationException("Offence is required.");
        }
        record.setFullName(request.fullName().trim());
        record.setAliases(blankToNull(request.aliases()));
        record.setNationalId(blankToNull(request.nationalId()));
        record.setDateOfBirth(request.dateOfBirth());
        record.setGender(blankToNull(request.gender()));
        record.setOffence(request.offence().trim());
        record.setCaseNumber(blankToNull(request.caseNumber()));
        record.setLastKnownAddress(blankToNull(request.lastKnownAddress()));
        record.setNotes(blankToNull(request.notes()));
        if (request.status() != null && !request.status().isBlank()) {
            try {
                record.setStatus(CriminalRecord.Status.valueOf(request.status().trim().toUpperCase(Locale.ROOT)));
            } catch (IllegalArgumentException e) {
                throw new ValidationException("Invalid criminal record status.");
            }
        }
    }

    private String blankToNull(String value) {
        return value == null || value.isBlank() ? null : value.trim();
    }
}

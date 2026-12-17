package et.gov.police.repository;

import et.gov.police.model.CriminalRecord;
import org.springframework.data.jpa.repository.JpaRepository;

import java.util.List;

public interface CriminalRecordRepository extends JpaRepository<CriminalRecord, Long> {
    List<CriminalRecord> findAllByOrderByCreatedAtDesc();
    List<CriminalRecord> findByStatusOrderByCreatedAtDesc(CriminalRecord.Status status);
}

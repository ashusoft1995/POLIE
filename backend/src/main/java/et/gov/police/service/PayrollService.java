package et.gov.police.service;

import et.gov.police.dto.PayrollRequest;
import et.gov.police.model.Payroll;
import et.gov.police.model.Employee;
import et.gov.police.repository.PayrollRepository;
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

import java.math.BigDecimal;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

/**
 * Service for Payroll management
 */
@Slf4j
@Service
@Transactional
public class PayrollService {

    @Autowired
    private PayrollRepository payrollRepository;

    /**
     * Get all payroll records with pagination
     */
    public Page<Payroll> getAllPayroll(int page, int limit, Optional<Integer> month, Optional<Integer> year) {
        log.info("Fetching payroll records - page: {}, limit: {}", page, limit);
        
        Sort sort = Sort.by("createdAt").descending();
        Pageable pageable = PageRequest.of(page, limit, sort);
        
        return payrollRepository.findAll(pageable);
    }

    /**
     * Get single payroll record
     */
    public Payroll getPayrollById(Long id) {
        log.info("Fetching payroll record - id: {}", id);
        return payrollRepository.findById(id)
            .orElseThrow(() -> new ResourceNotFoundException(
                "Payroll record not found with ID: " + id
            ));
    }

    /**
     * Create payroll record
     */
    public Payroll createPayroll(PayrollRequest request, Employee employee) {
        log.info("Creating payroll record - employeeId: {}", employee.getId());
        
        validatePayrollRequest(request);
        
        // Check for duplicate
        Optional<Payroll> existing = payrollRepository.findByEmployeeAndPayMonthAndPayYear(
            employee,
            request.getPayMonth(),
            request.getPayYear()
        );
        
        if (existing.isPresent()) {
            throw new ValidationException(
                "Payroll record already exists for this employee for " +
                request.getPayMonth() + "/" + request.getPayYear()
            );
        }
        
        Payroll payroll = new Payroll();
        payroll.setEmployee(employee);
        payroll.setBasicSalary(request.getBasicSalary());
        payroll.setAllowances(request.getAllowances() != null ? request.getAllowances() : BigDecimal.ZERO);
        payroll.setDeductions(request.getDeductions() != null ? request.getDeductions() : BigDecimal.ZERO);
        payroll.setPayMonth(request.getPayMonth());
        payroll.setPayYear(request.getPayYear());
        payroll.setStatus(Payroll.PaymentStatus.DRAFT);
        payroll.setCreatedAt(LocalDateTime.now());
        
        // Calculate net salary
        BigDecimal netSalary = payroll.getBasicSalary()
            .add(payroll.getAllowances())
            .subtract(payroll.getDeductions());
        payroll.setNetSalary(netSalary);
        
        Payroll saved = payrollRepository.save(payroll);
        log.info("Payroll record created successfully - id: {}", saved.getId());
        return saved;
    }

    /**
     * Update payroll record
     */
    public Payroll updatePayroll(Long id, PayrollRequest request) {
        log.info("Updating payroll record - id: {}", id);
        
        validatePayrollRequest(request);
        
        Payroll payroll = getPayrollById(id);
        
        payroll.setBasicSalary(request.getBasicSalary());
        payroll.setAllowances(request.getAllowances() != null ? request.getAllowances() : BigDecimal.ZERO);
        payroll.setDeductions(request.getDeductions() != null ? request.getDeductions() : BigDecimal.ZERO);
        
        // Recalculate net salary
        BigDecimal netSalary = payroll.getBasicSalary()
            .add(payroll.getAllowances())
            .subtract(payroll.getDeductions());
        payroll.setNetSalary(netSalary);
        
        Payroll updated = payrollRepository.save(payroll);
        log.info("Payroll record updated successfully - id: {}", updated.getId());
        return updated;
    }

    /**
     * Process payroll (mark as processed)
     */
    public Payroll processPayroll(Long id) {
        log.info("Processing payroll record - id: {}", id);
        
        Payroll payroll = getPayrollById(id);
        
        if (payroll.getStatus() != Payroll.PaymentStatus.DRAFT) {
            throw new ValidationException("Only draft payroll records can be processed");
        }
        
        payroll.setStatus(Payroll.PaymentStatus.PROCESSED);
        payroll.setProcessedAt(LocalDateTime.now());
        
        Payroll updated = payrollRepository.save(payroll);
        log.info("Payroll record processed successfully - id: {}", updated.getId());
        return updated;
    }

    /**
     * Mark payroll as paid
     */
    public Payroll markAsPaid(Long id) {
        log.info("Marking payroll as paid - id: {}", id);
        
        Payroll payroll = getPayrollById(id);
        payroll.setStatus(Payroll.PaymentStatus.PAID);
        payroll.setPaidAt(LocalDateTime.now());
        
        Payroll updated = payrollRepository.save(payroll);
        log.info("Payroll marked as paid successfully - id: {}", updated.getId());
        return updated;
    }

    /**
     * Get payroll records by employee
     */
    public List<Payroll> getPayrollByEmployee(Employee employee) {
        log.info("Fetching payroll records for employee - employeeId: {}", employee.getId());
        return payrollRepository.findByEmployeeOrderByPayYearDescPayMonthDesc(employee);
    }

    /**
     * Get payroll records by month and year
     */
    public List<Payroll> getPayrollByMonthYear(Integer month, Integer year) {
        log.info("Fetching payroll records for {}/{}", month, year);
        return payrollRepository.findByPayMonthAndPayYear(month, year);
    }

    /**
     * Delete payroll record
     */
    public void deletePayroll(Long id) {
        log.info("Deleting payroll record - id: {}", id);
        
        Payroll payroll = getPayrollById(id);
        
        if (payroll.getStatus() != Payroll.PaymentStatus.DRAFT) {
            throw new ValidationException("Cannot delete non-draft payroll records");
        }
        
        payrollRepository.delete(payroll);
        log.info("Payroll record deleted successfully - id: {}", id);
    }

    /**
     * Validate payroll request
     */
    private void validatePayrollRequest(PayrollRequest request) {
        if (request.getBasicSalary() == null || request.getBasicSalary().compareTo(BigDecimal.ZERO) <= 0) {
            throw new ValidationException("Basic salary must be greater than 0");
        }
        
        if (request.getPayMonth() == null || request.getPayMonth() < 1 || request.getPayMonth() > 12) {
            throw new ValidationException("Pay month must be between 1 and 12");
        }
        
        if (request.getPayYear() == null) {
            throw new ValidationException("Pay year is required");
        }
    }
}

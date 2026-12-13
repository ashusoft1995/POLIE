package et.gov.police.service;

import et.gov.police.dto.PayrollRequest;
import et.gov.police.exception.ResourceNotFoundException;
import et.gov.police.exception.ValidationException;
import et.gov.police.model.Payroll;
import et.gov.police.model.User;
import et.gov.police.repository.PayrollRepository;
import et.gov.police.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.beans.factory.annotation.Autowired;

import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;

@Service
@Transactional
public class PayrollService {
    private final PayrollRepository payrollRepository;
    private final UserRepository userRepository;
    @Autowired
    private EmailService emailService;

    public PayrollService(PayrollRepository payrollRepository, UserRepository userRepository) {
        this.payrollRepository = payrollRepository;
        this.userRepository = userRepository;
    }

    public Payroll generatePayroll(PayrollRequest request, Long generatedById) {
        validateRequest(request);
        if (request.getEmployeeId() == null) {
            throw new ValidationException("Employee id is required.");
        }
        User employee = getEnabledUser(request.getEmployeeId());
        User generator = getEnabledUser(generatedById);
        if (payrollRepository.findByEmployeeAndPayMonthAndPayYear(
                employee, request.getPayMonth(), request.getPayYear()).isPresent()) {
            throw new ValidationException("Payroll already exists for this employee and period.");
        }

        BigDecimal allowances = amountOrZero(request.getAllowances());
        BigDecimal overtimePay = amountOrZero(request.getOvertimePay());
        BigDecimal deductions = amountOrZero(request.getDeductions());
        BigDecimal taxAmount = amountOrZero(request.getTaxAmount());
        Payroll payroll = new Payroll();
        payroll.setEmployee(employee);
        payroll.setPayMonth(request.getPayMonth());
        payroll.setPayYear(request.getPayYear());
        payroll.setBasicSalary(request.getBasicSalary());
        payroll.setAllowances(allowances);
        payroll.setOvertimePay(overtimePay);
        payroll.setDeductions(deductions);
        payroll.setTaxAmount(taxAmount);
        payroll.setNetSalary(request.getBasicSalary().add(allowances).add(overtimePay)
                .subtract(deductions).subtract(taxAmount));
        payroll.setNotes(request.getNotes());
        payroll.setStatus(Payroll.PaymentStatus.PENDING);
        payroll.setGeneratedAt(LocalDateTime.now());
        payroll.setProcessedBy(generator);
        Payroll saved = payrollRepository.save(payroll);
        notifyEmployee(saved, "Payroll generated",
                "Payroll for " + saved.getPayMonth() + "/" + saved.getPayYear()
                        + " was generated. Net salary: " + saved.getNetSalary() + ".");
        return saved;
    }

    @Transactional(readOnly = true)
    public List<Payroll> getAllPayrolls() {
        return payrollRepository.findAllByOrderByGeneratedAtDesc();
    }

    @Transactional(readOnly = true)
    public Payroll getPayrollById(Long id) {
        return payrollRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Payroll record not found."));
    }

    @Transactional(readOnly = true)
    public List<Payroll> getEmployeePayrolls(Long employeeId) {
        User employee = userRepository.findById(employeeId)
                .orElseThrow(() -> new ResourceNotFoundException("Employee not found."));
        return payrollRepository.findByEmployeeOrderByPayYearDescPayMonthDesc(employee);
    }

    @Transactional(readOnly = true)
    public List<Payroll> getPayrollsByPeriod(Integer month, Integer year) {
        if (month == null || month < 1 || month > 12 || year == null) {
            throw new ValidationException("A valid month and year are required.");
        }
        return payrollRepository.findByPayMonthAndPayYear(month, year);
    }

    public Payroll updatePayrollStatus(Long id, Payroll.PaymentStatus status, String paymentReference) {
        if (status == null) {
            throw new ValidationException("A valid payroll status is required.");
        }
        Payroll payroll = getPayrollById(id);
        Payroll.PaymentStatus current = payroll.getStatus();
        boolean allowed = current == status
                || (current == Payroll.PaymentStatus.PENDING
                    && (status == Payroll.PaymentStatus.APPROVED || status == Payroll.PaymentStatus.CANCELLED))
                || (current == Payroll.PaymentStatus.APPROVED
                    && (status == Payroll.PaymentStatus.PAID || status == Payroll.PaymentStatus.CANCELLED));
        if (!allowed) {
            throw new ValidationException("Invalid payroll status transition.");
        }
        payroll.setStatus(status);
        if (status == Payroll.PaymentStatus.APPROVED) {
            payroll.setProcessedAt(LocalDateTime.now());
        } else if (status == Payroll.PaymentStatus.PAID) {
            payroll.setPaymentDate(LocalDate.now());
            if (paymentReference != null && !paymentReference.isBlank()) {
                payroll.setPaymentReference(paymentReference.trim());
            }
        }
        Payroll saved = payrollRepository.save(payroll);
        notifyEmployee(saved, "Payroll status update",
                "Payroll for " + saved.getPayMonth() + "/" + saved.getPayYear()
                        + " status is " + status.name() + ".");
        return saved;
    }

    private User getEnabledUser(Long id) {
        if (id == null) {
            throw new ValidationException("User id is required.");
        }
        User user = userRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("User not found."));
        if (!user.isEnabled()) {
            throw new ValidationException("User account is disabled.");
        }
        return user;
    }

    private void notifyEmployee(Payroll payroll, String title, String details) {
        if (emailService != null && payroll.getEmployee() != null
                && payroll.getEmployee().getEmail() != null) {
            emailService.sendNotificationEmail(
                    payroll.getEmployee().getEmail(), payroll.getEmployee().getFullName(),
                    title, title, details);
        }
    }

    private void validateRequest(PayrollRequest request) {
        if (request == null || request.getBasicSalary() == null
                || request.getBasicSalary().compareTo(BigDecimal.ZERO) <= 0) {
            throw new ValidationException("Basic salary must be greater than zero.");
        }
        if (request.getPayMonth() == null || request.getPayMonth() < 1 || request.getPayMonth() > 12
                || request.getPayYear() == null || request.getPayYear() < 2000) {
            throw new ValidationException("A valid pay month and year are required.");
        }
        if (amountOrZero(request.getAllowances()).signum() < 0
                || amountOrZero(request.getOvertimePay()).signum() < 0
                || amountOrZero(request.getDeductions()).signum() < 0
                || amountOrZero(request.getTaxAmount()).signum() < 0) {
            throw new ValidationException("Payroll amounts cannot be negative.");
        }
    }

    private BigDecimal amountOrZero(BigDecimal amount) {
        return amount == null ? BigDecimal.ZERO : amount;
    }
}

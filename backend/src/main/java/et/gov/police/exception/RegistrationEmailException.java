package et.gov.police.exception;

public class RegistrationEmailException extends RuntimeException {
    public RegistrationEmailException(Throwable cause) {
        super("Unable to send the email. Please try again.", cause);
    }
}

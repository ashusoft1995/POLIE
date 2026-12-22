package et.gov.police.service;

import et.gov.police.exception.RegistrationEmailException;
import org.junit.jupiter.api.Test;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.test.util.ReflectionTestUtils;

import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verifyNoInteractions;

class EmailServiceTest {

    @Test
    void activationEmailFailsExplicitlyWhenNoMailProviderIsConfigured() {
        JavaMailSender mailSender = mock(JavaMailSender.class);
        EmailService service = new EmailService(mailSender);
        ReflectionTestUtils.setField(service, "senderAddress", "");
        ReflectionTestUtils.setField(service, "mailPassword", "");
        ReflectionTestUtils.setField(service, "brevoApiKey", "");
        ReflectionTestUtils.setField(service, "resendApiKey", "");

        RegistrationEmailException error = assertThrows(
                RegistrationEmailException.class,
                () -> service.sendOfficerActivationEmail(
                        "officer@example.com", "Officer Example", "https://police.example/activate"));

        assertTrue(error.getMessage().contains("configure MAIL_USERNAME and MAIL_PASSWORD"));
        verifyNoInteractions(mailSender);
    }
}

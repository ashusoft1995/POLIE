package et.gov.police.service;

import com.fasterxml.jackson.databind.ObjectMapper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;
import org.springframework.beans.factory.annotation.Value;

import et.gov.police.exception.RegistrationEmailException;

import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.util.List;
import java.util.Map;

@Service
public class EmailService {

    private static final Logger log = LoggerFactory.getLogger(EmailService.class);
    private static final ObjectMapper JSON = new ObjectMapper();
    private static final HttpClient HTTP = HttpClient.newBuilder()
            .connectTimeout(Duration.ofSeconds(10))
            .build();

    private final JavaMailSender mailSender;

    @Value("${spring.mail.username:}")
    private String senderAddress;

    @Value("${spring.mail.password:}")
    private String mailPassword;

    @Value("${BREVO_API_KEY:}")
    private String brevoApiKey;

    @Value("${RESEND_API_KEY:}")
    private String resendApiKey;

    @Value("${MAIL_FROM:}")
    private String mailFrom;

    public EmailService(JavaMailSender mailSender) {
        this.mailSender = mailSender;
    }

    private boolean isHttpsApiConfigured() {
        return (brevoApiKey != null && !brevoApiKey.isBlank())
                || (resendApiKey != null && !resendApiKey.isBlank());
    }

    private boolean isMailConfigured() {
        return isHttpsApiConfigured()
                || (senderAddress != null && !senderAddress.isBlank()
                && mailPassword != null && !mailPassword.isBlank()
                && !senderAddress.contains("example.com")
                && !mailPassword.contains("your-"));
    }

    private String effectiveSender() {
        if (mailFrom != null && !mailFrom.isBlank()) return mailFrom.trim();
        if (senderAddress != null && !senderAddress.isBlank()) return senderAddress.trim();
        return "onboarding@resend.dev";
    }

    private void sendViaHttpsApi(String toEmail, String subject, String content, boolean isHtml) throws Exception {
        String from = effectiveSender();
        if (brevoApiKey != null && !brevoApiKey.isBlank()) {
            Map<String, Object> payload = Map.of(
                    "sender", Map.of("name", "Hossana City Police Station", "email", from),
                    "to", List.of(Map.of("email", toEmail)),
                    "subject", subject,
                    isHtml ? "htmlContent" : "textContent", content
            );
            HttpRequest req = HttpRequest.newBuilder()
                    .uri(URI.create("https://api.brevo.com/v3/smtp/email"))
                    .timeout(Duration.ofSeconds(15))
                    .header("accept", "application/json")
                    .header("content-type", "application/json")
                    .header("api-key", brevoApiKey.trim())
                    .POST(HttpRequest.BodyPublishers.ofString(JSON.writeValueAsString(payload)))
                    .build();
            HttpResponse<String> resp = HTTP.send(req, HttpResponse.BodyHandlers.ofString());
            if (resp.statusCode() < 200 || resp.statusCode() >= 300) {
                throw new IllegalStateException("Brevo API error (" + resp.statusCode() + "): " + resp.body());
            }
            return;
        }
        Map<String, Object> payload = Map.of(
                "from", "Hossana City Police Station <" + from + ">",
                "to", List.of(toEmail),
                "subject", subject,
                isHtml ? "html" : "text", content
        );
        HttpRequest req = HttpRequest.newBuilder()
                .uri(URI.create("https://api.resend.com/emails"))
                .timeout(Duration.ofSeconds(15))
                .header("content-type", "application/json")
                .header("Authorization", "Bearer " + resendApiKey.trim())
                .POST(HttpRequest.BodyPublishers.ofString(JSON.writeValueAsString(payload)))
                .build();
        HttpResponse<String> resp = HTTP.send(req, HttpResponse.BodyHandlers.ofString());
        if (resp.statusCode() < 200 || resp.statusCode() >= 300) {
            throw new IllegalStateException("Resend API error (" + resp.statusCode() + "): " + resp.body());
        }
    }

    private void deliverEmail(String toEmail, String subject, String content, boolean isHtml) throws Exception {
        if (isHttpsApiConfigured()) {
            sendViaHttpsApi(toEmail, subject, content, isHtml);
            return;
        }
        var message = mailSender.createMimeMessage();
        var helper = new MimeMessageHelper(message, isHtml, "UTF-8");
        helper.setFrom(senderAddress, "Hossana City Police Station");
        helper.setTo(toEmail);
        helper.setSubject(subject);
        helper.setText(content, isHtml);
        mailSender.send(message);
    }

    @Async
    public void sendOtpEmail(String toEmail, String officerName, String otp) {
        if (!isMailConfigured()) {
            log.warn("[DEV MAIL] SMTP not configured — Password reset OTP for {} ({}): {}", toEmail, officerName, otp);
            return;
        }
        try {
            deliverEmail(toEmail, "Password Reset OTP — Hossana Police Station", buildOtpHtml(officerName, otp), true);
            log.info("OTP email sent to {}", toEmail);

        } catch (Exception e) {
            log.error("Failed to send OTP email to {}: {}", toEmail, e.getMessage());
        }
    }

    public void sendCitizenSignupOtp(String toEmail, String fullName, String otp) {
        if (!isMailConfigured()) {
            log.warn("[DEV MAIL] SMTP not configured — Citizen signup OTP for {} ({}): {}", toEmail, fullName, otp);
            return;
        }
        try {
            deliverEmail(
                    toEmail,
                    "Verify your citizen account",
                    """
                Hello %s,

                Your Hossana City Police citizen-account verification code is:

                %s

                This code expires in 60 seconds. You can request another code after it expires.
                If you did not request this account, you can ignore this email.
                """.formatted(fullName, otp),
                    false);
        } catch (Exception e) {
            log.error("Failed to send citizen registration verification email", e);
            throw new RegistrationEmailException(e);
        }
    }

    public void sendOfficerActivationEmail(String toEmail, String fullName, String activationUrl) {
        if (!isMailConfigured()) {
            log.warn("[DEV MAIL] SMTP not configured — Officer activation link for {} ({}): {}", toEmail, fullName, activationUrl);
            return;
        }
        try {
            deliverEmail(
                    toEmail,
                    "Activate your Hossana Police officer account",
                    """
                <!DOCTYPE html>
                <html>
                <body style="margin:0;padding:24px;font-family:Arial,sans-serif;background:#F4F7FB;">
                  <div style="max-width:520px;margin:auto;background:#fff;border-radius:16px;padding:28px;border:1px solid #E2E8F0;">
                    <h1 style="margin:0 0 12px;color:#102A43;font-size:20px;">Hossana City Police</h1>
                    <p style="color:#334E68;">Hello %s,</p>
                    <p style="color:#475569;line-height:1.6;">Your officer account has been approved. Use the secure link below to set your password and activate your account.</p>
                    <p style="margin:24px 0;"><a href="%s" style="background:#2563EB;color:#fff;text-decoration:none;padding:12px 20px;border-radius:10px;font-weight:bold;">Activate account</a></p>
                    <p style="color:#64748B;font-size:13px;">This one-time link expires in 24 hours. If you did not expect this email, contact your administrator.</p>
                  </div>
                </body>
                </html>
                """.formatted(escapeHtml(fullName), escapeHtml(activationUrl)),
                    true);
            log.info("Officer activation email sent to {}", toEmail);
        } catch (Exception e) {
            log.error("Failed to send officer activation email to {}", toEmail, e);
            throw new RegistrationEmailException(e);
        }
    }

    @Async
    public void sendNotificationEmail(
            String toEmail, String recipientName, String subject, String notificationTitle, String details) {
        if (toEmail == null || toEmail.isBlank()) return;
        try {
            var message = mailSender.createMimeMessage();
            var helper = new MimeMessageHelper(message, true, "UTF-8");
            helper.setFrom(senderAddress, "Hossana City Police Station");
            helper.setTo(toEmail.trim());
            helper.setSubject(subject);
            helper.setText("""
                <!DOCTYPE html>
                <html>
                <body style="margin:0;padding:24px;font-family:Arial,sans-serif;background:#F4F7FB;">
                  <div style="max-width:520px;margin:auto;background:#fff;border-radius:16px;padding:28px;border:1px solid #E2E8F0;">
                    <h1 style="margin:0 0 12px;color:#102A43;font-size:20px;">Hossana City Police</h1>
                    <p style="color:#334E68;">Dear %s,</p>
                    <h2 style="color:#2563EB;font-size:16px;">%s</h2>
                    <p style="color:#475569;line-height:1.6;">%s</p>
                    <p style="color:#94A3B8;font-size:12px;margin-top:24px;">This is an automated police-service notification.</p>
                  </div>
                </body>
                </html>
                """.formatted(
                        escapeHtml(recipientName),
                        escapeHtml(notificationTitle),
                        escapeHtml(details).replace("\n", "<br>")),
                    true);
            mailSender.send(message);
            log.info("Notification email sent to {}", toEmail);
        } catch (Exception e) {
            log.error("Failed to send notification email to {}", toEmail, e);
        }
    }

    private String escapeHtml(String value) {
        if (value == null) return "";
        return value
                .replace("&", "&amp;")
                .replace("<", "&lt;")
                .replace(">", "&gt;")
                .replace("\"", "&quot;")
                .replace("'", "&#39;");
    }

    private String buildOtpHtml(String name, String otp) {
        return """
            <!DOCTYPE html>
            <html>
            <body style="margin:0;padding:0;font-family:Arial,sans-serif;background:#F4F7FB;">
              <div style="max-width:520px;margin:40px auto;background:#fff;border-radius:16px;overflow:hidden;box-shadow:0 4px 24px rgba(16,42,67,.15);">
                <div style="background:#102A43;padding:28px 32px;text-align:center;">
                  <h1 style="color:#fff;margin:0;font-size:20px;">🛡️ HOSSANA CITY POLICE</h1>
                  <p style="color:#93C5FD;margin:6px 0 0;font-size:13px;">Password Reset Request</p>
                </div>
                <div style="padding:36px 32px;">
                  <p style="color:#243B53;font-size:16px;margin:0 0 12px;">Dear <strong>%s</strong>,</p>
                  <p style="color:#64748B;font-size:14px;line-height:1.6;margin:0 0 28px;">
                    Your OTP expires in <strong>15 minutes</strong>.
                  </p>
                  <div style="background:#F4F7FB;border:2px dashed #2563EB;border-radius:12px;padding:24px;text-align:center;margin:0 0 28px;">
                    <p style="color:#64748B;font-size:12px;margin:0 0 8px;">One-Time Password</p>
                    <div style="font-size:40px;font-weight:900;letter-spacing:12px;color:#102A43;">%s</div>
                  </div>
                  <p style="color:#94A3B8;font-size:13px;border-top:1px solid #E2E8F0;padding-top:20px;margin:0;">
                    If you did not request this, please ignore this email.
                  </p>
                </div>
              </div>
            </body>
            </html>
            """.formatted(name, otp);
    }
}

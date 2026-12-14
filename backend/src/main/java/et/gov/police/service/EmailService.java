package et.gov.police.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.scheduling.annotation.Async;
import org.springframework.stereotype.Service;
import org.springframework.beans.factory.annotation.Value;

import et.gov.police.exception.RegistrationEmailException;

@Service
public class EmailService {

    private static final Logger log = LoggerFactory.getLogger(EmailService.class);

    private final JavaMailSender mailSender;

    @Value("${spring.mail.username:}")
    private String senderAddress;

    @Value("${spring.mail.password:}")
    private String mailPassword;

    public EmailService(JavaMailSender mailSender) {
        this.mailSender = mailSender;
    }

    private boolean isMailConfigured() {
        return senderAddress != null && !senderAddress.isBlank()
                && mailPassword != null && !mailPassword.isBlank()
                && !senderAddress.contains("example.com")
                && !mailPassword.contains("your-");
    }

    @Async
    public void sendOtpEmail(String toEmail, String officerName, String otp) {
        if (!isMailConfigured()) {
            log.warn("[DEV MAIL] SMTP not configured — Password reset OTP for {} ({}): {}", toEmail, officerName, otp);
            return;
        }
        try {
            var message = mailSender.createMimeMessage();
            var helper  = new MimeMessageHelper(message, true, "UTF-8");

            helper.setFrom(senderAddress, "Hossana City Police Station");
            helper.setTo(toEmail);
            helper.setSubject("Password Reset OTP — Hossana Police Station");
            helper.setText(buildOtpHtml(officerName, otp), true);

            mailSender.send(message);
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
            var message = mailSender.createMimeMessage();
            var helper = new MimeMessageHelper(message, false, "UTF-8");
            helper.setFrom(senderAddress, "Hossana City Police Station");
            helper.setTo(toEmail);
            helper.setSubject("Verify your citizen account");
            helper.setText("""
                Hello %s,

                Your Hossana City Police citizen-account verification code is:

                %s

                This code expires in 60 seconds. You can request another code after it expires.
                If you did not request this account, you can ignore this email.
                """.formatted(fullName, otp));
            mailSender.send(message);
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
            var message = mailSender.createMimeMessage();
            var helper = new MimeMessageHelper(message, true, "UTF-8");
            helper.setFrom(senderAddress, "Hossana City Police Station");
            helper.setTo(toEmail);
            helper.setSubject("Activate your Hossana Police officer account");
            helper.setText("""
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
                """.formatted(escapeHtml(fullName), escapeHtml(activationUrl)), true);
            mailSender.send(message);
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

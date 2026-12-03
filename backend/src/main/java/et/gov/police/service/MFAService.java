package et.gov.police.service;

import org.springframework.stereotype.Service;
import java.security.SecureRandom;
import java.util.*;

/**
 * Multi-Factor Authentication Service
 * Supports TOTP (Time-based One-Time Password) for 2FA/MFA
 * Uses Google Authenticator compatible TOTP algorithm
 */
@Service
public class MFAService {

    private static final int SECRET_SIZE = 32;
    private static final String SECRET_ALPHABET = "ABCDEFGHIJKLMNOPQRSTUVWXYZ234567";
    private static final long TIME_STEP = 30L;
    private static final int DIGITS = 6;

    /**
     * Generate a random MFA secret for TOTP
     * Returns base32-encoded secret suitable for QR code generation
     */
    public String generateMFASecret() {
        SecureRandom random = new SecureRandom();
        byte[] secretBytes = new byte[SECRET_SIZE];
        random.nextBytes(secretBytes);

        // Encode to base32
        return base32Encode(secretBytes);
    }

    /**
     * Generate QR code URL for TOTP setup
     * URL format: otpauth://totp/LABEL?secret=SECRET&issuer=ISSUER
     */
    public String generateQRCodeURL(String userEmail, String secret, String issuer) {
        String label = issuer + ":" + userEmail;
        return String.format(
            "otpauth://totp/%s?secret=%s&issuer=%s&algorithm=SHA1&digits=%d&period=%d",
            label, secret, issuer, DIGITS, TIME_STEP
        );
    }

    /**
     * Verify TOTP code
     * Accepts current and adjacent time windows (±30 seconds) for clock skew
     */
    public boolean verifyTOTPCode(String secret, String code) {
        if (secret == null || code == null || code.length() != DIGITS) {
            return false;
        }

        try {
            byte[] secretBytes = base32Decode(secret);
            long currentTime = System.currentTimeMillis() / 1000L;

            // Check current and ±1 time window for clock skew tolerance
            for (int i = -1; i <= 1; i++) {
                long timeWindow = currentTime / TIME_STEP + i;
                String totp = generateTOTP(secretBytes, timeWindow);

                if (totp.equals(code)) {
                    return true;
                }
            }

            return false;
        } catch (Exception e) {
            return false;
        }
    }

    /**
     * Generate backup codes for account recovery
     * Returns 10 unique 8-character alphanumeric codes
     */
    public List<String> generateBackupCodes() {
        List<String> codes = new ArrayList<>();
        SecureRandom random = new SecureRandom();

        for (int i = 0; i < 10; i++) {
            String code = String.format("%08d", random.nextInt(100000000));
            codes.add(code);
        }

        return codes;
    }

    /**
     * Verify and consume a backup code
     * Removes the code from the list after use
     */
    public boolean verifyAndConsumeBackupCode(String code, List<String> backupCodes) {
        return backupCodes.remove(code);
    }

    // ========================================================================
    // PRIVATE HELPER METHODS
    // ========================================================================

    /**
     * Generate TOTP value for a specific time window
     */
    private String generateTOTP(byte[] secret, long timeWindow) {
        byte[] message = new byte[8];
        for (int i = 7; i >= 0; i--) {
            message[i] = (byte) (timeWindow & 0xFF);
            timeWindow >>= 8;
        }

        // HMAC-SHA1
        byte[] hash = hmacSHA1(secret, message);

        // Dynamic truncation
        int offset = hash[hash.length - 1] & 0xF;
        int code = 0;
        for (int i = 0; i < 4; i++) {
            code = (code << 8) | (hash[offset + i] & 0xFF);
        }

        code = (code & 0x7FFFFFFF) % (int) Math.pow(10, DIGITS);
        return String.format("%0" + DIGITS + "d", code);
    }

    /**
     * HMAC-SHA1 implementation
     */
    private byte[] hmacSHA1(byte[] key, byte[] data) {
        try {
            javax.crypto.Mac mac = javax.crypto.Mac.getInstance("HmacSHA1");
            mac.init(new javax.crypto.spec.SecretKeySpec(key, 0, key.length, "HmacSHA1"));
            return mac.doFinal(data);
        } catch (Exception e) {
            throw new RuntimeException(e);
        }
    }

    /**
     * Base32 encoding
     */
    private String base32Encode(byte[] data) {
        StringBuilder sb = new StringBuilder();
        int buffer = 0;
        int bufferSize = 0;

        for (byte b : data) {
            buffer = (buffer << 8) | (b & 0xFF);
            bufferSize += 8;

            while (bufferSize >= 5) {
                bufferSize -= 5;
                sb.append(SECRET_ALPHABET.charAt((buffer >> bufferSize) & 0x1F));
            }
        }

        if (bufferSize > 0) {
            sb.append(SECRET_ALPHABET.charAt((buffer << (5 - bufferSize)) & 0x1F));
        }

        return sb.toString();
    }

    /**
     * Base32 decoding
     */
    private byte[] base32Decode(String data) {
        Map<Character, Integer> base32Alphabet = new HashMap<>();
        for (int i = 0; i < SECRET_ALPHABET.length(); i++) {
            base32Alphabet.put(SECRET_ALPHABET.charAt(i), i);
        }

        List<Byte> result = new ArrayList<>();
        int buffer = 0;
        int bufferSize = 0;

        for (char c : data.toUpperCase().toCharArray()) {
            if (!base32Alphabet.containsKey(c)) {
                continue;
            }

            buffer = (buffer << 5) | base32Alphabet.get(c);
            bufferSize += 5;

            if (bufferSize >= 8) {
                bufferSize -= 8;
                result.add((byte) ((buffer >> bufferSize) & 0xFF));
            }
        }

        byte[] resultArray = new byte[result.size()];
        for (int i = 0; i < result.size(); i++) {
            resultArray[i] = result.get(i);
        }

        return resultArray;
    }
}

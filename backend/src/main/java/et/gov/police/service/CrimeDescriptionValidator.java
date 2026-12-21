package et.gov.police.service;

import org.springframework.stereotype.Component;

import java.util.Locale;
import java.text.Normalizer;
import java.util.regex.Pattern;

@Component
public final class CrimeDescriptionValidator {
    private static final Pattern WORDS = Pattern.compile("[\\p{L}\\p{N}]+");
    private static final Pattern REPEATED_CHARACTER = Pattern.compile("(.)\\1{5,}", Pattern.DOTALL);
    private static final Pattern KEYBOARD_SEQUENCE =
            Pattern.compile("asdfghjkl|qwertyuiop|zxcvbnm|mnbvcxz|lkjhgfdsa|poiuytrewq");
    private static final Pattern ASCII_CONSONANT_RUN = Pattern.compile("[a-z]{12,}");

    public Result validate(String input) {
        String normalized = input == null ? "" : Normalizer.normalize(input, Normalizer.Form.NFC)
                .trim().replaceAll("\\s+", " ");
        if (normalized.length() < 20) {
            return Result.invalid(normalized, "Description must be at least 20 characters.");
        }

        var matcher = WORDS.matcher(normalized);
        var words = new java.util.ArrayList<String>();
        boolean containsLetter = false;
        while (matcher.find()) {
            String word = matcher.group();
            words.add(word);
            containsLetter |= word.codePoints().anyMatch(Character::isLetter);
        }
        long meaningfulWords = words.stream()
                .filter(word -> word.codePoints().anyMatch(Character::isLetter))
                .count();
        if (!containsLetter || meaningfulWords < 4) {
            return Result.invalid(normalized, "Use at least four meaningful words to describe the incident.");
        }

        String compact = normalized.replaceAll("\\s+", "").toLowerCase(Locale.ROOT);
        if (REPEATED_CHARACTER.matcher(normalized).find()
                || KEYBOARD_SEQUENCE.matcher(compact).find()) {
            return Result.invalid(normalized, "Enter a description of what happened, not repeated or keyboard characters.");
        }
        if (words.size() >= 4 && words.stream()
                .map(word -> word.toLowerCase(Locale.ROOT))
                .distinct()
                .count() == 1) {
            return Result.invalid(normalized, "Repeated words do not provide enough incident details.");
        }

        boolean suspicious = words.stream().anyMatch(CrimeDescriptionValidator::looksLikeRandomText);
        return new Result(normalized, true, suspicious, null);
    }

    private static boolean looksLikeRandomText(String word) {
        String lower = word.toLowerCase(Locale.ROOT);
        if (!ASCII_CONSONANT_RUN.matcher(lower).matches()) {
            return false;
        }
        long vowels = lower.chars().filter(c -> "aeiou".indexOf(c) >= 0).count();
        return vowels <= 1;
    }

    public record Result(String normalized, boolean valid, boolean requiresReview, String error) {
        private static Result invalid(String normalized, String error) {
            return new Result(normalized, false, false, error);
        }
    }
}

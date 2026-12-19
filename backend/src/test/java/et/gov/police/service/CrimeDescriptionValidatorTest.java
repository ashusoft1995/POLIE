package et.gov.police.service;

import org.junit.jupiter.api.Test;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertTrue;

class CrimeDescriptionValidatorTest {
    private final CrimeDescriptionValidator validator = new CrimeDescriptionValidator();

    @Test
    void acceptsEnglishAmharicAndAfaanOromoDescriptions() {
        assertTrue(validator.validate(
                "A motorcycle accident occurred near the main market and one person was injured.").valid());
        assertTrue(validator.validate(
                "Namni tokko naannoo gabaa guddaatti konkolaataadhaan rukutame.").valid());
        assertTrue(validator.validate(
                "በዋናው ገበያ አካባቢ የመኪና አደጋ ተከስቷል።").valid());
    }

    @Test
    void rejectsEmptyNumbersRandomTextAndRepeatedWords() {
        assertFalse(validator.validate("   ").valid());
        assertFalse(validator.validate("123456789012345678901").valid());
        assertFalse(validator.validate("sjkhdsahbhbdhjd").valid());
        assertFalse(validator.validate("test test test test").valid());
    }

    @Test
    void normalizesWhitespaceAndFlagsSuspiciousTextForReview() {
        var result = validator.validate(
                "A report states abcdfghjklmn near the market and one witness saw it.");
        assertTrue(result.valid());
        assertTrue(result.requiresReview());
        assertEquals("A report states abcdfghjklmn near the market and one witness saw it.", result.normalized());
    }
}

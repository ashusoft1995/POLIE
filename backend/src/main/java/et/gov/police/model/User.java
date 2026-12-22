package et.gov.police.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import org.hibernate.annotations.CreationTimestamp;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDateTime;
import java.time.LocalDate;

@Entity
@Table(name = "users", indexes = {
    @Index(name = "idx_users_email",    columnList = "email",    unique = true),
    @Index(name = "idx_users_username", columnList = "username", unique = true)
})
public class User {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @NotBlank
    @Column(nullable = false, unique = true, length = 60)
    private String username;

    @Email @NotBlank
    @Column(nullable = false, unique = true, length = 150)
    private String email;

    @NotBlank
    @Column(nullable = false)
    @JsonIgnore
    private String password;

    @Column(length = 100)
    private String fullName;

    @Column(length = 20)
    private String phone;

    @Column(name = "national_id", length = 50)
    private String nationalId;

    @Column(name = "date_of_birth")
    private LocalDate dateOfBirth;

    @Column(length = 20)
    private String gender;

    @Column(columnDefinition = "TEXT")
    private String address;

    @Column(length = 100)
    private String city;

    @Column(columnDefinition = "TEXT")
    private String bio;

    @JsonIgnore
    @Column(name = "avatar_data_url", columnDefinition = "TEXT")
    private String avatarDataUrl;

    @Column(unique = true, length = 20)
    private String citizenNumber;

    @Enumerated(EnumType.STRING)
    @Column(nullable = false, length = 30)
    private Role role;

    @Column(length = 30)
    private String badge;

    @Column(length = 60)
    private String rank;

    @Column(nullable = false)
    private boolean enabled = true;

    @Column(nullable = false, columnDefinition = "boolean not null default false")
    private boolean archived = false;

    @Column(nullable = false, columnDefinition = "boolean not null default true")
    private boolean accountActivated = true;

    @Column(nullable = false)
    private boolean accountLocked = false;

    @JsonIgnore
    @Column(length = 64)
    private String activationTokenHash;

    @JsonIgnore
    private LocalDateTime activationTokenExpiry;

    @Column(length = 6)
    @JsonIgnore
    private String resetOtp;

    @JsonIgnore
    private LocalDateTime resetOtpExpiry;

    @Column(nullable = false)
    private int failedLoginAttempts = 0;

    private LocalDateTime lastLoginAt;

    @CreationTimestamp
    @Column(updatable = false)
    private LocalDateTime createdAt;

    @UpdateTimestamp
    private LocalDateTime updatedAt;

    public User() {}

    private User(Builder b) {
        this.username             = b.username;
        this.email                = b.email;
        this.password             = b.password;
        this.fullName             = b.fullName;
        this.phone                = b.phone;
        this.role                 = b.role;
        this.badge                = b.badge;
        this.rank                 = b.rank;
        this.enabled              = b.enabled;
        this.accountActivated    = b.accountActivated;
        this.accountLocked        = b.accountLocked;
        this.failedLoginAttempts  = b.failedLoginAttempts;
    }

    public static Builder builder() { return new Builder(); }

    public static class Builder {
        private String  username;
        private String  email;
        private String  password;
        private String  fullName;
        private String  phone;
        private Role    role;
        private String  badge;
        private String  rank;
        private boolean enabled             = true;
        private boolean accountActivated   = true;
        private boolean accountLocked       = false;
        private int     failedLoginAttempts = 0;

        public Builder username(String v)            { this.username = v; return this; }
        public Builder email(String v)               { this.email = v; return this; }
        public Builder password(String v)            { this.password = v; return this; }
        public Builder fullName(String v)            { this.fullName = v; return this; }
        public Builder phone(String v)               { this.phone = v; return this; }
        public Builder role(Role v)                  { this.role = v; return this; }
        public Builder badge(String v)               { this.badge = v; return this; }
        public Builder rank(String v)                { this.rank = v; return this; }
        public Builder enabled(boolean v)            { this.enabled = v; return this; }
        public Builder accountActivated(boolean v)   { this.accountActivated = v; return this; }
        public Builder accountLocked(boolean v)      { this.accountLocked = v; return this; }
        public User build()                          { return new User(this); }
    }

    // Getters
    public Long          getId()                  { return id; }
    public String        getUsername()            { return username; }
    public String        getEmail()               { return email; }
    public String        getPassword()            { return password; }
    public String        getFullName()            { return fullName; }
    public String        getPhone()               { return phone; }
    public String        getNationalId()           { return nationalId; }
    public LocalDate    getDateOfBirth()          { return dateOfBirth; }
    public String        getGender()               { return gender; }
    public String        getAddress()              { return address; }
    public String        getCity()                 { return city; }
    public String        getBio()                  { return bio; }
    @JsonIgnore
    public String        getAvatarDataUrl()         { return avatarDataUrl; }
    public String        getCitizenNumber()        { return citizenNumber; }
    public Role          getRole()                { return role; }
    public String        getBadge()               { return badge; }
    public String        getRank()                { return rank; }
    public boolean       isEnabled()              { return enabled; }
    public boolean       isArchived()             { return archived; }
    public boolean       isAccountActivated()     { return accountActivated; }
    public boolean       isAccountLocked()        { return accountLocked; }
    public String        getActivationTokenHash() { return activationTokenHash; }
    public LocalDateTime getActivationTokenExpiry() { return activationTokenExpiry; }
    public String        getResetOtp()            { return resetOtp; }
    public LocalDateTime getResetOtpExpiry()      { return resetOtpExpiry; }
    public int           getFailedLoginAttempts() { return failedLoginAttempts; }
    public LocalDateTime getLastLoginAt()         { return lastLoginAt; }
    public LocalDateTime getCreatedAt()           { return createdAt; }
    public LocalDateTime getUpdatedAt()           { return updatedAt; }

    // Setters
    public void setId(Long v)                         { this.id = v; }
    public void setUsername(String v)                 { this.username = v; }
    public void setEmail(String v)                    { this.email = v; }
    public void setPassword(String v)                 { this.password = v; }
    public void setFullName(String v)                 { this.fullName = v; }
    public void setPhone(String v)                    { this.phone = v; }
    public void setNationalId(String v)               { this.nationalId = v; }
    public void setDateOfBirth(LocalDate v)           { this.dateOfBirth = v; }
    public void setGender(String v)                   { this.gender = v; }
    public void setAddress(String v)                  { this.address = v; }
    public void setCity(String v)                     { this.city = v; }
    public void setBio(String v)                      { this.bio = v; }
    public void setAvatarDataUrl(String v)             { this.avatarDataUrl = v; }
    public void setCitizenNumber(String v)             { this.citizenNumber = v; }
    public void setRole(Role v)                       { this.role = v; }
    public void setBadge(String v)                    { this.badge = v; }
    public void setRank(String v)                     { this.rank = v; }
    public void setEnabled(boolean v)                 { this.enabled = v; }
    public void setArchived(boolean v)                { this.archived = v; }
    public void setAccountActivated(boolean v)        { this.accountActivated = v; }
    public void setAccountLocked(boolean v)           { this.accountLocked = v; }
    public void setActivationTokenHash(String v)      { this.activationTokenHash = v; }
    public void setActivationTokenExpiry(LocalDateTime v) { this.activationTokenExpiry = v; }
    public void setResetOtp(String v)                 { this.resetOtp = v; }
    public void setResetOtpExpiry(LocalDateTime v)    { this.resetOtpExpiry = v; }
    public void setFailedLoginAttempts(int v)         { this.failedLoginAttempts = v; }
    public void setLastLoginAt(LocalDateTime v)       { this.lastLoginAt = v; }

    // Helpers
    public boolean isResetOtpValid(String otp) {
        return resetOtp != null
            && resetOtp.equals(otp)
            && resetOtpExpiry != null
            && LocalDateTime.now().isBefore(resetOtpExpiry);
    }

    public void clearResetOtp() {
        this.resetOtp = null;
        this.resetOtpExpiry = null;
    }

    public boolean hasValidActivationTokenAt(LocalDateTime now) {
        return !accountActivated
                && activationTokenHash != null
                && activationTokenExpiry != null
                && now.isBefore(activationTokenExpiry);
    }

    public void clearActivationToken() {
        this.activationTokenHash = null;
        this.activationTokenExpiry = null;
    }
}

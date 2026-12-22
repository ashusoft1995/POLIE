package et.gov.police.model;

import jakarta.persistence.*;
import org.hibernate.annotations.UpdateTimestamp;

import java.time.LocalDateTime;

@Entity
@Table(name = "user_preferences")
public class UserPreferences {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.LAZY, optional = false)
    @JoinColumn(name = "user_id", nullable = false, unique = true)
    private User user;

    @Column(nullable = false, length = 10)
    private String language = "en";

    @Column(name = "dark_mode", nullable = false)
    private boolean darkMode = true;

    @Column(name = "notification_settings", nullable = false, columnDefinition = "TEXT")
    private String notificationSettings = "{}";

    @UpdateTimestamp
    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    public Long getId() { return id; }
    public User getUser() { return user; }
    public String getLanguage() { return language; }
    public boolean isDarkMode() { return darkMode; }
    public String getNotificationSettings() { return notificationSettings; }
    public LocalDateTime getUpdatedAt() { return updatedAt; }

    public void setUser(User value) { user = value; }
    public void setLanguage(String value) { language = value; }
    public void setDarkMode(boolean value) { darkMode = value; }
    public void setNotificationSettings(String value) { notificationSettings = value; }
}

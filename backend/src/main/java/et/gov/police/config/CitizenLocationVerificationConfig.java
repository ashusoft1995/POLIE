package et.gov.police.config;

import et.gov.police.security.CitizenLocationVerificationInterceptor;
import org.springframework.context.annotation.Configuration;
import org.springframework.web.servlet.config.annotation.InterceptorRegistry;
import org.springframework.web.servlet.config.annotation.WebMvcConfigurer;

@Configuration
public class CitizenLocationVerificationConfig implements WebMvcConfigurer {
    private final CitizenLocationVerificationInterceptor interceptor;

    public CitizenLocationVerificationConfig(CitizenLocationVerificationInterceptor interceptor) {
        this.interceptor = interceptor;
    }

    @Override
    public void addInterceptors(InterceptorRegistry registry) {
        registry.addInterceptor(interceptor);
    }
}

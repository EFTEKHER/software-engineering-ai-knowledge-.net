package bus;

import java.time.Clock;
import java.time.Duration;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.boot.context.properties.*;
import org.springframework.context.annotation.Bean;
import org.springframework.scheduling.annotation.EnableScheduling;

@SpringBootApplication
@ConfigurationPropertiesScan
@EnableScheduling
public class App {
    public static void main(String[] args) { SpringApplication.run(App.class, args); }

    @Bean Clock clock() { return Clock.systemUTC(); }      // one clock for all, a test can turn it

    @ConfigurationProperties("bus")
    public record Settings(String jwtKey, Duration hold, int maxSeats, int limitPerMinute) {}
}

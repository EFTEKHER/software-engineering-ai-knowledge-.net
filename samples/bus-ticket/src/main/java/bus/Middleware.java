package bus;

import jakarta.servlet.*;
import jakarta.servlet.http.*;
import java.io.IOException;
import java.time.Clock;
import java.util.*;
import java.util.concurrent.ConcurrentHashMap;
import java.util.concurrent.atomic.AtomicInteger;
import org.slf4j.*;
import org.springframework.core.Ordered;
import org.springframework.core.annotation.Order;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

/** Every request gets a number, and a line in the log. */
@Component
@Order(Ordered.HIGHEST_PRECEDENCE)
class RequestLog extends OncePerRequestFilter {
    private static final Logger log = LoggerFactory.getLogger(RequestLog.class);

    @Override
    protected void doFilterInternal(HttpServletRequest q, HttpServletResponse a, FilterChain chain) throws ServletException, IOException {
        String id = UUID.randomUUID().toString().substring(0, 8);
        MDC.put("id", id);
        a.setHeader("X-Request-Id", id);
        long start = System.nanoTime();
        try {
            chain.doFilter(q, a);
        } finally {
            log.info("{} {} {} -> {} in {} ms", id, q.getMethod(), q.getRequestURI(), a.getStatus(), (System.nanoTime() - start) / 1_000_000);
            MDC.clear();
        }
    }
}

/** Nobody may send more than 60 changes a minute. So a robot cannot hold all seats. */
@Component
@Order(Ordered.HIGHEST_PRECEDENCE + 1)
class Limit extends OncePerRequestFilter {
    private record Window(long minute, AtomicInteger calls) {}
    private final Map<String, Window> windows = new ConcurrentHashMap<>();
    private final App.Settings settings;
    private final Clock clock;
    Limit(App.Settings settings, Clock clock) { this.settings = settings; this.clock = clock; }

    @Override
    protected boolean shouldNotFilter(HttpServletRequest q) { return q.getMethod().equals("GET"); }

    @Override
    protected void doFilterInternal(HttpServletRequest q, HttpServletResponse a, FilterChain chain) throws ServletException, IOException {
        long minute = clock.instant().getEpochSecond() / 60;
        String who = Objects.requireNonNullElse(q.getHeader("Authorization"), q.getRemoteAddr());
        var w = windows.compute(who, (_, old) -> old == null || old.minute() != minute ? new Window(minute, new AtomicInteger()) : old);
        if (w.calls().incrementAndGet() > settings.limitPerMinute()) {
            a.setStatus(429);
            a.setHeader("Retry-After", "60");
            return;
        }
        if (windows.size() > 10_000) windows.values().removeIf(x -> x.minute() != minute);
        chain.doFilter(q, a);
    }
}

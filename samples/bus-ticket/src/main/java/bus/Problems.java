package bus;

import java.util.TreeMap;
import org.slf4j.*;
import org.springframework.http.*;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.context.request.WebRequest;
import org.springframework.web.servlet.mvc.method.annotation.ResponseEntityExceptionHandler;

@RestControllerAdvice
class Problems extends ResponseEntityExceptionHandler {
    static class NotFound extends RuntimeException { NotFound(String what) { super(what + " was not found"); } }
    static class Refused extends RuntimeException { Refused(String why) { super(why); } }

    private static final Logger log = LoggerFactory.getLogger(Problems.class);

    @ExceptionHandler ProblemDetail missing(NotFound e) { return ProblemDetail.forStatusAndDetail(HttpStatus.NOT_FOUND, e.getMessage()); }
    @ExceptionHandler ProblemDetail refused(Refused e) { return ProblemDetail.forStatusAndDetail(HttpStatus.CONFLICT, e.getMessage()); }

    @ExceptionHandler ProblemDetail unknown(Exception e) {
        log.error("Unknown error", e);                      // the request id stands in the log line
        return ProblemDetail.forStatusAndDetail(HttpStatus.INTERNAL_SERVER_ERROR, "Something went wrong. Tell us the number " + MDC.get("id"));
    }

    @Override
    protected ResponseEntity<Object> handleMethodArgumentNotValid(MethodArgumentNotValidException e, HttpHeaders h, HttpStatusCode s, WebRequest r) {
        var p = ProblemDetail.forStatusAndDetail(s, "Please correct the form");
        var fields = new TreeMap<String, String>();
        e.getFieldErrors().forEach(f -> fields.put(f.getField(), f.getDefaultMessage()));
        p.setProperty("fields", fields);
        return ResponseEntity.status(s).body(p);
    }
}

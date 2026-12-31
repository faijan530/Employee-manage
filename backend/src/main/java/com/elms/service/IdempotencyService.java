package com.elms.service;

import com.elms.entity.IdempotencyRecord;
import com.elms.repository.IdempotencyRecordRepository;
import com.fasterxml.jackson.core.JsonProcessingException;
import com.fasterxml.jackson.databind.ObjectMapper;
import java.util.Optional;
import java.util.function.Supplier;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
public class IdempotencyService {

    private static final int MAX_KEY_LENGTH = 128;

    private final IdempotencyRecordRepository repository;
    private final ObjectMapper objectMapper;

    public IdempotencyService(IdempotencyRecordRepository repository, ObjectMapper objectMapper) {
        this.repository = repository;
        this.objectMapper = objectMapper;
    }

    @Transactional
    public <T> ResponseEntity<?> execute(
            String rawKey,
            Long userId,
            String requestPath,
            HttpStatus successStatus,
            Supplier<T> action) {
        if (rawKey == null || rawKey.isBlank()) {
            return ResponseEntity.status(successStatus).body(action.get());
        }

        String key = rawKey.trim();
        if (key.length() > MAX_KEY_LENGTH) {
            throw new IllegalArgumentException(
                    "Idempotency-Key header must be at most " + MAX_KEY_LENGTH + " characters");
        }

        Optional<IdempotencyRecord> existing =
                repository.findByIdempotencyKeyAndUserIdAndRequestPath(key, userId, requestPath);
        if (existing.isPresent()) {
            return replay(existing.get());
        }

        T body = action.get();
        String serialized = serialize(body);

        try {
            repository.saveAndFlush(new IdempotencyRecord(
                    key, userId, requestPath, successStatus.value(), serialized));
        } catch (DataIntegrityViolationException ex) {
            return repository.findByIdempotencyKeyAndUserIdAndRequestPath(key, userId, requestPath)
                    .map(this::replay)
                    .orElseThrow(() -> ex);
        }

        return ResponseEntity.status(successStatus)
                .contentType(MediaType.APPLICATION_JSON)
                .body(body);
    }

    private ResponseEntity<String> replay(IdempotencyRecord record) {
        return ResponseEntity.status(record.getStatusCode())
                .header("Idempotent-Replay", "true")
                .contentType(MediaType.APPLICATION_JSON)
                .body(record.getResponseBody());
    }

    private String serialize(Object body) {
        try {
            return objectMapper.writeValueAsString(body);
        } catch (JsonProcessingException ex) {
            throw new IllegalStateException("Failed to serialize idempotent response", ex);
        }
    }
}

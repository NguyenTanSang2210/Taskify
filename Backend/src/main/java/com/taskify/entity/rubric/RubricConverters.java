package com.taskify.entity.rubric;

import jakarta.persistence.AttributeConverter;
import jakarta.persistence.Converter;
import tools.jackson.core.type.TypeReference;
import tools.jackson.databind.json.JsonMapper;

import java.util.List;

/** Lưu danh sách tiêu chí / điểm tiêu chí thành JSON trong một cột TEXT (đọc cùng dòng, không thêm câu SQL). */
public final class RubricConverters {

    private static final JsonMapper JSON = JsonMapper.builder().build();

    private RubricConverters() {
    }

    private static <T> String write(List<T> value) {
        return value == null || value.isEmpty() ? null : JSON.writeValueAsString(value);
    }

    private static <T> List<T> read(String raw, TypeReference<List<T>> type) {
        return raw == null || raw.isBlank() ? null : List.copyOf(JSON.readValue(raw, type));
    }

    @Converter
    public static class Criteria implements AttributeConverter<List<Criterion>, String> {
        @Override
        public String convertToDatabaseColumn(List<Criterion> value) {
            return write(value);
        }

        @Override
        public List<Criterion> convertToEntityAttribute(String raw) {
            return read(raw, new TypeReference<>() { });
        }
    }

    @Converter
    public static class Scores implements AttributeConverter<List<CriterionScore>, String> {
        @Override
        public String convertToDatabaseColumn(List<CriterionScore> value) {
            return write(value);
        }

        @Override
        public List<CriterionScore> convertToEntityAttribute(String raw) {
            return read(raw, new TypeReference<>() { });
        }
    }
}

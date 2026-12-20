package com.taskify.service;

import org.junit.jupiter.api.Test;

import java.nio.charset.StandardCharsets;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertTrue;

/** P5-C2 — định dạng iCal: thoát ký tự, gập dòng dài theo byte UTF-8 không cắt giữa ký tự. */
class CalendarFeedFormatTest {

    @Test
    void escapesTextAndFoldsLongLinesByUtf8Bytes() {
        assertEquals("a\\, b\\; c\\\\d\\ne", CalendarFeedService.text("a, b; c\\d\ne"));
        StringBuilder out = new StringBuilder();
        String content = "SUMMARY:" + "Đề tài quản lý tiến độ đồ án tốt nghiệp ".repeat(4);
        CalendarFeedService.line(out, content);
        for (String physical : out.toString().split("\r\n")) {
            assertTrue(physical.getBytes(StandardCharsets.UTF_8).length <= 75, "mỗi dòng vật lý tối đa 75 byte: " + physical);
        }
        assertEquals(content, CalendarFeedService.unfold(out.toString()).get(0));
    }
}

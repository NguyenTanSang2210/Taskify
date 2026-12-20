package com.taskify.service;

import com.taskify.entity.CalendarEvent;
import com.taskify.entity.DefenseTopic;
import com.taskify.entity.Milestone;
import com.taskify.entity.User;
import com.taskify.exception.ApiException;
import com.taskify.repository.CalendarEventRepository;
import com.taskify.repository.DefenseCommitteeMemberRepository;
import com.taskify.repository.DefenseTopicRepository;
import com.taskify.repository.MilestoneRepository;
import com.taskify.repository.TopicRegistrationRepository;
import com.taskify.repository.TopicRepository;
import com.taskify.repository.UserRepository;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.nio.charset.StandardCharsets;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.security.SecureRandom;
import java.time.LocalDateTime;
import java.time.ZoneId;
import java.time.ZoneOffset;
import java.time.format.DateTimeFormatter;
import java.util.Base64;
import java.util.HashSet;
import java.util.HexFormat;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.stream.Collectors;

/**
 * P5-C2 — lịch riêng dạng iCal (RFC 5545) để ứng dụng lịch tự đồng bộ: sự kiện và hạn mốc của các đề tài người dùng
 * tham gia (sinh viên: đề tài đã được duyệt; giảng viên: đề tài hướng dẫn) và giờ bảo vệ. Đường dẫn chứa một mã bí
 * mật ngẫu nhiên 256 bit, chỉ lưu mã băm; tạo lại hoặc tắt thì đường dẫn cũ hết hiệu lực.
 */
@Service
@SuppressWarnings("null")
public class CalendarFeedService {

    private static final SecureRandom RANDOM = new SecureRandom();
    private static final DateTimeFormatter UTC = DateTimeFormatter.ofPattern("yyyyMMdd'T'HHmmss'Z'");

    private final UserRepository userRepo;
    private final TopicRepository topicRepo;
    private final TopicRegistrationRepository regRepo;
    private final CalendarEventRepository eventRepo;
    private final MilestoneRepository milestoneRepo;
    private final DefenseTopicRepository defenseTopicRepo;
    private final DefenseCommitteeMemberRepository memberRepo;
    private final SecurityScopeService scope;
    private final AuditLogService auditLog;

    public CalendarFeedService(UserRepository userRepo, TopicRepository topicRepo, TopicRegistrationRepository regRepo,
                               CalendarEventRepository eventRepo, MilestoneRepository milestoneRepo, DefenseTopicRepository defenseTopicRepo,
                               DefenseCommitteeMemberRepository memberRepo, SecurityScopeService scope, AuditLogService auditLog) {
        this.userRepo = userRepo;
        this.topicRepo = topicRepo;
        this.regRepo = regRepo;
        this.eventRepo = eventRepo;
        this.milestoneRepo = milestoneRepo;
        this.defenseTopicRepo = defenseTopicRepo;
        this.memberRepo = memberRepo;
        this.scope = scope;
        this.auditLog = auditLog;
    }

    public record FeedStatus(boolean enabled, String path) {
    }

    @Transactional(readOnly = true)
    public FeedStatus status() {
        return new FeedStatus(scope.requireCurrentUser().getCalendarTokenHash() != null, null);
    }

    /** Tạo (hoặc tạo lại) đường dẫn lịch; mã bí mật chỉ trả về đúng lần này. */
    @Transactional
    public FeedStatus rotate() {
        User me = scope.requireCurrentUser();
        byte[] raw = new byte[32];
        RANDOM.nextBytes(raw);
        String token = Base64.getUrlEncoder().withoutPadding().encodeToString(raw);
        me.setCalendarTokenHash(hash(token));
        userRepo.save(me);
        auditLog.log("ROTATE_CALENDAR_FEED", "User", me.getId().toString(), "calendar feed link created");
        return new FeedStatus(true, "/api/calendar/feed/" + token + ".ics");
    }

    @Transactional
    public void revoke() {
        User me = scope.requireCurrentUser();
        me.setCalendarTokenHash(null);
        userRepo.save(me);
        auditLog.log("REVOKE_CALENDAR_FEED", "User", me.getId().toString(), "calendar feed link revoked");
    }

    /** Nội dung lịch của chủ đường dẫn; mã sai hoặc đã thu hồi → 404 (không lộ là mã từng tồn tại). */
    @Transactional(readOnly = true)
    public String feed(String token) {
        if (token == null || !token.matches("[A-Za-z0-9_-]{43}")) throw ApiException.notFound("Không tìm thấy lịch.");
        User u = userRepo.findByCalendarTokenHash(hash(token)).orElseThrow(() -> ApiException.notFound("Không tìm thấy lịch."));
        Long id = u.getId();

        Set<Long> topicIds = new HashSet<>(regRepo.findApprovedTopicIdsOfStudent(id));
        topicIds.addAll(topicRepo.findIdsByLecturer(id));
        Map<Long, DefenseTopic> defense = new LinkedHashMap<>();
        if (!topicIds.isEmpty()) defenseTopicRepo.findByTopicIds(topicIds).forEach(d -> defense.put(d.getId(), d));
        Set<Long> committees = memberRepo.findOfLecturer(id).stream().map(m -> m.getCommittee().getId()).collect(Collectors.toSet());
        if (!committees.isEmpty()) defenseTopicRepo.findByCommitteeIds(committees).forEach(d -> defense.putIfAbsent(d.getId(), d));
        defenseTopicRepo.findByReviewer(id).forEach(d -> defense.putIfAbsent(d.getId(), d));

        StringBuilder ics = new StringBuilder();
        line(ics, "BEGIN:VCALENDAR");
        line(ics, "VERSION:2.0");
        line(ics, "PRODID:-//Taskify//Lich do an//VI");
        line(ics, "CALSCALE:GREGORIAN");
        line(ics, "METHOD:PUBLISH");
        line(ics, "X-WR-CALNAME:" + text("Taskify: " + u.getFullName()));
        line(ics, "X-WR-TIMEZONE:" + ZoneId.systemDefault().getId());
        String stamp = utc(LocalDateTime.now());
        if (!topicIds.isEmpty()) {
            for (CalendarEvent e : eventRepo.findByTopic_IdIn(topicIds)) {
                if (e.getStartTime() == null) continue;
                LocalDateTime end = e.getEndTime() != null && e.getEndTime().isAfter(e.getStartTime()) ? e.getEndTime() : e.getStartTime().plusHours(1);
                event(ics, "event-" + e.getId(), stamp, e.getStartTime(), end, e.getTitle(), e.getDescription(), e.getTopic().getTitle());
            }
            for (Milestone m : milestoneRepo.findByTopic_IdIn(topicIds)) {
                if (m.getDeadline() == null) continue;
                event(ics, "milestone-" + m.getId(), stamp, m.getDeadline().minusMinutes(30), m.getDeadline(),
                        "Hạn nộp: " + m.getTitle(), m.getDescription(), m.getTopic().getTitle());
            }
        }
        for (DefenseTopic d : defense.values()) {
            LocalDateTime at = d.getSlotAt() != null ? d.getSlotAt() : d.getCommittee().getDefenseAt();
            if (at == null) continue;
            String where = d.getCommittee().getLocation() == null ? "" : " · " + d.getCommittee().getLocation();
            event(ics, "defense-" + d.getId(), stamp, at, at.plusMinutes(45), "Bảo vệ: " + d.getTopic().getTitle(),
                    d.getCommittee().getName() + where, d.getTopic().getTitle());
        }
        line(ics, "END:VCALENDAR");
        return ics.toString();
    }

    private static void event(StringBuilder ics, String uid, String stamp, LocalDateTime start, LocalDateTime end,
                              String summary, String description, String topicTitle) {
        line(ics, "BEGIN:VEVENT");
        line(ics, "UID:" + uid + "@taskify");
        line(ics, "DTSTAMP:" + stamp);
        line(ics, "DTSTART:" + utc(start));
        line(ics, "DTEND:" + utc(end));
        line(ics, "SUMMARY:" + text(summary));
        String desc = (description == null || description.isBlank() ? "" : description + "\n") + "Đề tài: " + topicTitle;
        line(ics, "DESCRIPTION:" + text(desc));
        line(ics, "END:VEVENT");
    }

    static String utc(LocalDateTime local) {
        return local.atZone(ZoneId.systemDefault()).withZoneSameInstant(ZoneOffset.UTC).format(UTC);
    }

    /** Thoát ký tự đặc biệt của TEXT trong iCal. */
    static String text(String s) {
        return s == null ? "" : s.replace("\\", "\\\\").replace(";", "\\;").replace(",", "\\,").replace("\r\n", "\\n").replace("\n", "\\n");
    }

    /** Ghi một dòng, gập dòng dài hơn 75 byte UTF-8 (không cắt giữa ký tự), kết thúc bằng CRLF. */
    static void line(StringBuilder out, String content) {
        int bytes = 0;
        StringBuilder cur = new StringBuilder();
        for (int i = 0; i < content.length(); ) {
            int cp = content.codePointAt(i);
            String ch = new String(Character.toChars(cp));
            int n = ch.getBytes(StandardCharsets.UTF_8).length;
            if (bytes + n > 75) {
                out.append(cur).append("\r\n ");
                cur.setLength(0);
                bytes = 1;
            }
            cur.append(ch);
            bytes += n;
            i += Character.charCount(cp);
        }
        out.append(cur).append("\r\n");
    }

    static String hash(String token) {
        try {
            return HexFormat.of().formatHex(MessageDigest.getInstance("SHA-256").digest(token.getBytes(StandardCharsets.UTF_8)));
        } catch (NoSuchAlgorithmException e) {
            throw new IllegalStateException(e);
        }
    }

    /** Dùng trong test: các dòng đã gập. */
    static List<String> unfold(String ics) {
        return List.of(ics.replace("\r\n ", "").split("\r\n"));
    }
}

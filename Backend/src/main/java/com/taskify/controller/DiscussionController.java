package com.taskify.controller;

import com.taskify.dto.request.DiscussionPostRequest;
import com.taskify.dto.request.DiscussionThreadRequest;
import com.taskify.dto.response.*;
import com.taskify.dto.response.PageResponse;
import com.taskify.service.DiscussionService;
import jakarta.validation.Valid;
import org.springframework.security.access.prepost.PreAuthorize;
import org.springframework.web.bind.annotation.*;

import java.util.List;

/** Thảo luận theo đề tài: chỉ thành viên đề tài (đã được duyệt / giảng viên hướng dẫn / quản trị) xem và đăng bài. */
@RestController
@RequestMapping("/api/discuss")
public class DiscussionController {

    private final DiscussionService service;

    public DiscussionController(DiscussionService service) {
        this.service = service;
    }

    @GetMapping("/threads")
    @PreAuthorize("isAuthenticated()")
    public List<DiscussionThreadDTO> listThreads(@RequestParam Long topicId) {
        return service.listThreads(topicId);
    }

    @PostMapping("/threads")
    @PreAuthorize("isAuthenticated()")
    public DiscussionThreadDTO createThread(@Valid @RequestBody DiscussionThreadRequest body) {
        return service.createThread(body);
    }

    @GetMapping("/threads/{threadId}/posts")
    @PreAuthorize("isAuthenticated()")
    public PageResponse<DiscussionPostDTO> listPosts(@PathVariable Long threadId,
                                                     @RequestParam(defaultValue = "0") int page,
                                                     @RequestParam(defaultValue = "50") int size) {
        return service.listPosts(threadId, page, size);
    }

    @PostMapping("/threads/{threadId}/posts")
    @PreAuthorize("isAuthenticated()")
    public DiscussionPostDTO addPost(@PathVariable Long threadId, @Valid @RequestBody DiscussionPostRequest body) {
        return service.addPost(threadId, body);
    }
}

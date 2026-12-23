package com.skillenv.api.notification.controller;

import java.util.List;
import java.util.Map;

import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PatchMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import com.skillenv.api.common.response.MessageResponse;
import com.skillenv.api.identity.entity.User;
import com.skillenv.api.identity.service.AuthService;
import com.skillenv.api.notification.dto.NotificationResponse;
import com.skillenv.api.notification.service.NotificationService;

@RestController
@RequestMapping("/api/v1/notifications")
public class NotificationController {

    private final NotificationService notificationService;
    private final AuthService authService;

    public NotificationController(NotificationService notificationService, AuthService authService) {
        this.notificationService = notificationService;
        this.authService = authService;
    }

    @GetMapping
    public ResponseEntity<Map<String, Object>> list() {
        User user = authService.getCurrentUser();
        List<NotificationResponse> items = notificationService.listForUser(user.getId());
        long unreadCount = notificationService.unreadCount(user.getId());
        return ResponseEntity.ok(Map.of(
                "unreadCount", unreadCount,
                "notifications", items
        ));
    }

    @PatchMapping("/{id}/read")
    public ResponseEntity<NotificationResponse> markRead(@PathVariable Long id) {
        User user = authService.getCurrentUser();
        return ResponseEntity.ok(notificationService.markRead(user.getId(), id));
    }

    @PatchMapping("/read-all")
    public ResponseEntity<MessageResponse> markAllRead() {
        User user = authService.getCurrentUser();
        notificationService.markAllRead(user.getId());
        return ResponseEntity.ok(new MessageResponse("All notifications marked as read."));
    }
}

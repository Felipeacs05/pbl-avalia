package com.uefs.tfs.avaliasystem.service;

import jakarta.mail.MessagingException;
import jakarta.mail.internet.MimeMessage;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.mail.javamail.JavaMailSender;
import org.springframework.mail.javamail.MimeMessageHelper;
import org.springframework.stereotype.Service;

@Slf4j
@Service
public class EmailService {
    @Autowired
    private JavaMailSender javaMailSender;

    @Value("${spring.mail.username:}")
    private String fromEmailId;

    @Value("${spring.mail.password:}")
    private String mailPassword;

    public void sendEmail(String toEmail, String subject, String body, Boolean isHtml) throws MessagingException {
        if (fromEmailId == null || fromEmailId.isBlank() || mailPassword == null || mailPassword.isBlank()) {
            log.warn("SMTP não configurado (MAIL_USERNAME/MAIL_PASSWORD ausentes). E-mail '{}' para {} registrado apenas no log.", subject, toEmail);
            log.info("[DEV EMAIL] To: {} | Subject: {} | Body: {}", toEmail, subject, body);
            return;
        }

        MimeMessage mimeMessage = javaMailSender.createMimeMessage();
        MimeMessageHelper helper = new MimeMessageHelper(mimeMessage, "UTF-8");

        helper.setFrom(fromEmailId);
        helper.setTo(toEmail);
        helper.setSubject(subject);
        helper.setText(body, isHtml);

        javaMailSender.send(mimeMessage);
    }
}

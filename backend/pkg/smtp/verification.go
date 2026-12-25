package smtp

import (
	"crypto/hmac"
	"crypto/sha256"
	"crypto/tls"
	"encoding/base64"
	"encoding/json"
	"errors"
	"fmt"
	"net"
	"net/mail"
	"net/smtp"
	"strings"
	"time"
)

type verifyClaims struct {
	Email string `json:"email"`
	Exp   int64  `json:"exp"`
}

func GenerateVerifyToken(email string, secret string, ttl time.Duration) (string, error) {
	claims := verifyClaims{
		Email: email,
		Exp:   time.Now().Add(ttl).Unix(),
	}
	payloadBytes, err := json.Marshal(claims)
	if err != nil {
		return "", err
	}

	payloadEnc := base64.RawURLEncoding.EncodeToString(payloadBytes)
	sig := signHMAC(payloadEnc, secret)
	return payloadEnc + "." + sig, nil
}

func ParseVerifyToken(token string, secret string) (string, error) {
	parts := strings.Split(token, ".")
	if len(parts) != 2 {
		return "", errors.New("format token tidak valid")
	}

	expectedSig := signHMAC(parts[0], secret)
	if !hmac.Equal([]byte(parts[1]), []byte(expectedSig)) {
		return "", errors.New("signature token tidak valid")
	}

	payloadBytes, err := base64.RawURLEncoding.DecodeString(parts[0])
	if err != nil {
		return "", err
	}

	var claims verifyClaims
	if err := json.Unmarshal(payloadBytes, &claims); err != nil {
		return "", err
	}

	if time.Now().Unix() > claims.Exp {
		return "", errors.New("token sudah kedaluwarsa")
	}

	return claims.Email, nil
}

func signHMAC(data, secret string) string {
	mac := hmac.New(sha256.New, []byte(secret))
	mac.Write([]byte(data))
	return base64.RawURLEncoding.EncodeToString(mac.Sum(nil))
}

type SMTPMailer struct {
	Host     string
	Port     string
	Username string
	Password string
	From     string
}

func NewSMTPMailer(host, port, username, password, from string) *SMTPMailer {
	if from == "" {
		from = username
	}
	return &SMTPMailer{
		Host:     host,
		Port:     port,
		Username: username,
		Password: password,
		From:     from,
	}
}

func (m *SMTPMailer) SendVerificationEmail(toEmail, verifyURL string) error {
	host := strings.TrimSpace(m.Host)
	port := strings.TrimSpace(m.Port)
	username := strings.TrimSpace(m.Username)
	password := strings.ReplaceAll(strings.TrimSpace(m.Password), " ", "")

	if host == "" || port == "" || strings.TrimSpace(m.From) == "" {
		return errors.New("konfigurasi SMTP host, port, dan from wajib diisi")
	}
	if strings.TrimSpace(toEmail) == "" || strings.TrimSpace(verifyURL) == "" {
		return errors.New("alamat penerima dan URL verifikasi wajib diisi")
	}

	from, err := mail.ParseAddress(strings.TrimSpace(m.From))
	if err != nil {
		return fmt.Errorf("SMTP_FROM tidak valid: %w", err)
	}
	to, err := mail.ParseAddress(strings.TrimSpace(toEmail))
	if err != nil {
		return fmt.Errorf("alamat penerima tidak valid: %w", err)
	}

	addr := net.JoinHostPort(host, port)
	conn, err := net.DialTimeout("tcp", addr, 15*time.Second)
	if err != nil {
		return fmt.Errorf("gagal terhubung ke server SMTP: %w", err)
	}
	defer conn.Close()

	resetDeadline := func() error {
		return conn.SetDeadline(time.Now().Add(15 * time.Second))
	}
	if err := resetDeadline(); err != nil {
		return fmt.Errorf("gagal mengatur timeout SMTP: %w", err)
	}

	client, err := smtp.NewClient(conn, host)
	if err != nil {
		return fmt.Errorf("gagal memulai sesi SMTP: %w", err)
	}
	defer client.Close()

	if ok, _ := client.Extension("STARTTLS"); ok {
		if err := resetDeadline(); err != nil {
			return fmt.Errorf("gagal memperbarui timeout STARTTLS: %w", err)
		}
		if err := client.StartTLS(&tls.Config{
			ServerName: host,
			MinVersion: tls.VersionTLS12,
		}); err != nil {
			return fmt.Errorf("gagal memulai STARTTLS: %w", err)
		}
	} else if port == "587" {
		return errors.New("server SMTP pada port 587 tidak mendukung STARTTLS")
	}

	if username != "" || password != "" {
		if username == "" || password == "" {
			return errors.New("SMTP_USER dan SMTP_PASS harus diisi bersama")
		}
		if err := resetDeadline(); err != nil {
			return fmt.Errorf("gagal memperbarui timeout AUTH: %w", err)
		}
		auth := smtp.PlainAuth("", username, password, host)
		if err := client.Auth(auth); err != nil {
			return fmt.Errorf("autentikasi SMTP gagal: %w", err)
		}
	}

	if err := resetDeadline(); err != nil {
		return fmt.Errorf("gagal memperbarui timeout MAIL/RCPT: %w", err)
	}
	if err := client.Mail(from.Address); err != nil {
		return fmt.Errorf("SMTP menolak pengirim: %w", err)
	}
	if err := client.Rcpt(to.Address); err != nil {
		return fmt.Errorf("SMTP menolak penerima: %w", err)
	}

	if err := resetDeadline(); err != nil {
		return fmt.Errorf("gagal memperbarui timeout DATA: %w", err)
	}
	writer, err := client.Data()
	if err != nil {
		return fmt.Errorf("gagal memulai isi email: %w", err)
	}

	message := fmt.Sprintf(
		"From: %s\r\nTo: %s\r\nSubject: Verifikasi Akun Anda\r\nMIME-Version: 1.0\r\nContent-Type: text/plain; charset=UTF-8\r\n\r\nKlik link berikut untuk mengaktifkan akun Anda:\r\n%s\r\n",
		from.String(), to.String(), verifyURL,
	)
	if _, err := fmt.Fprint(writer, message); err != nil {
		_ = writer.Close()
		return fmt.Errorf("gagal menulis isi email: %w", err)
	}
	if err := writer.Close(); err != nil {
		return fmt.Errorf("gagal mengirim isi email: %w", err)
	}

	_ = resetDeadline()
	_ = client.Quit()
	return nil
}

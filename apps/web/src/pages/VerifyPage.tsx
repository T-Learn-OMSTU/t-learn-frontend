import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, ArrowRight, Clock } from "lucide-react";
import { isApiConfigured } from "../api/client";
import { sendOtp, verifyOtp } from "../api/auth";

const DEMO_CODE = "171717";

export function VerifyPage() {
  const navigate = useNavigate();
  const [codeDigits, setCodeDigits] = useState(["", "", "", "", "", ""]);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState(
    Number(sessionStorage.getItem("tlearn-otp-retry-after") || 0),
  );
  const email = sessionStorage.getItem("tlearn-email") || "";
  const code = codeDigits.join("");
  const demoMode = !isApiConfigured() || sessionStorage.getItem("tlearn-demo-mode") === "true";

  useEffect(() => {
    if (secondsLeft <= 0) return;
    const timer = window.setTimeout(() => setSecondsLeft((value) => Math.max(0, value - 1)), 1000);
    return () => window.clearTimeout(timer);
  }, [secondsLeft]);

  useEffect(() => {
    if (!notice) return;
    const timer = window.setTimeout(() => setNotice(""), 3500);
    return () => window.clearTimeout(timer);
  }, [notice]);

  function updateDigit(index: number, value: string) {
    const digit = value.replace(/\D/g, "").slice(-1);
    setCodeDigits((current) =>
      current.map((item, currentIndex) => (currentIndex === index ? digit : item)),
    );
  }

  async function handleSubmit() {
    setError("");
    if (code.length !== 6) {
      setError("Введите все 6 цифр кода");
      return;
    }
    setIsLoading(true);
    try {
      if (demoMode) {
        if (code !== DEMO_CODE) throw new Error("Для демонстрации используйте код 171717");
        localStorage.setItem("tlearn-demo-session", "true");
      } else {
        const requestId = sessionStorage.getItem("tlearn-otp-request-id");
        if (!requestId) throw new Error("Не найден запрос кода. Вернитесь и запросите код заново.");
        const result = await verifyOtp(requestId, code);
        localStorage.setItem("tlearn-access-token", result.accessToken);
        localStorage.setItem(
          "tlearn-token-expires-at",
          String(Date.now() + result.expiresIn * 1000),
        );
      }
      navigate("/learn", { replace: true });
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Не удалось подтвердить код");
    } finally {
      setIsLoading(false);
    }
  }

  async function resendCode() {
    if (secondsLeft > 0 || demoMode) return;
    setError("");
    try {
      const result = await sendOtp(email);
      sessionStorage.setItem("tlearn-otp-request-id", result.requestId);
      sessionStorage.setItem("tlearn-otp-expires-in", String(result.expiresIn));
      setSecondsLeft(result.retryAfter);
      setCodeDigits(["", "", "", "", "", ""]);
      setNotice("Новый код отправлен на почту");
    } catch (requestError) {
      setError(
        requestError instanceof Error ? requestError.message : "Не удалось отправить код повторно",
      );
    }
  }

  return (
    <main className="verify-page">
      {notice && (
        <div className="demo-notice" role="status">
          {notice}
        </div>
      )}
      <button className="back-button" onClick={() => navigate("/login")} aria-label="Назад">
        <ArrowLeft />
      </button>
      <span className="step-pill verify-step">
        <i />
        Шаг 2 из 2
      </span>
      <section className="verify-content">
        <h1>Введите код</h1>
        <p>
          {demoMode ? (
            <>
              Для демонстрации используйте код <strong>171717</strong>.
            </>
          ) : (
            "Мы отправили шестизначный код на адрес:"
          )}
          <br />
          <strong>{email}</strong>
          <br />
          <button className="text-link" onClick={() => navigate("/login")}>
            Изменить
          </button>
        </p>
        <div className="code-inputs">
          {codeDigits.map((digit, index) => (
            <input
              key={index}
              aria-label={`Цифра ${index + 1}`}
              inputMode="numeric"
              maxLength={1}
              value={digit}
              onChange={(event) => updateDigit(index, event.target.value)}
            />
          ))}
        </div>
        {error && (
          <p className="auth-error" role="alert">
            {error}
          </p>
        )}
        <p className="resend">
          <Clock size={19} />
          {demoMode
            ? "Демонстрационный режим"
            : secondsLeft > 0
              ? `Повторная отправка через ${secondsLeft} сек.`
              : "Можно запросить новый код"}
        </p>
        {!demoMode && (
          <button className="text-link resend-link" disabled={secondsLeft > 0} onClick={resendCode}>
            Отправить код ещё раз
          </button>
        )}
      </section>
      <button className="primary verify-submit" onClick={handleSubmit} disabled={isLoading}>
        {isLoading ? "Проверка..." : "Войти"} <ArrowRight />
      </button>
    </main>
  );
}

import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Globe, Languages, Mail, Headset, ArrowRight } from "lucide-react";
import { isApiConfigured } from "../api/client";
import { sendOtp } from "../api/auth";

export function LoginPage() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();

  async function submit(event: React.FormEvent) {
    event.preventDefault();
    setError("");
    setIsLoading(true);
    try {
      if (isApiConfigured()) {
        sessionStorage.removeItem("tlearn-demo-mode");
        const result = await sendOtp(email.trim());
        sessionStorage.setItem("tlearn-email", email.trim());
        sessionStorage.setItem("tlearn-otp-request-id", result.requestId);
        sessionStorage.setItem("tlearn-otp-retry-after", String(result.retryAfter));
        sessionStorage.setItem("tlearn-otp-expires-in", String(result.expiresIn));
      } else {
        // Локальный демонстрационный режим, когда VITE_API_URL не задан.
        sessionStorage.setItem("tlearn-demo-mode", "true");
        sessionStorage.setItem("tlearn-email", email.trim());
      }
      navigate("/verify");
    } catch (requestError) {
      setError(requestError instanceof Error ? requestError.message : "Не удалось отправить код");
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <main className="auth-page">
      <div className="auth-glow" />
      <section className="auth-panel">
        <div className="auth-top">
          <span className="step-pill">
            <i />
            Шаг 1 из 2
          </span>
          <span className="language">
            <Globe size={21} /> RU
          </span>
        </div>
        <div className="auth-center">
          <div className="auth-logo">
            T
            <span>
              <Languages size={21} />
            </span>
          </div>
          <h1>Вход в T-English</h1>
          <p>
            {isApiConfigured()
              ? "Введите рабочую почту. Мы отправим на неё код подтверждения."
              : "Демонстрационный режим: для входа используйте код 171717."}
          </p>
          <form onSubmit={submit}>
            <label className="email-field">
              <Mail />
              <input
                type="email"
                placeholder="name@company.com"
                value={email}
                onChange={(event) => setEmail(event.target.value)}
                required
              />
            </label>
            {error && (
              <p className="auth-error" role="alert">
                {error}
              </p>
            )}
            <button className="primary auth-submit" disabled={isLoading}>
              {isLoading ? "Отправка..." : "Получить код"} <ArrowRight />
            </button>
          </form>
        </div>
        <a className="support-link" href="mailto:support@example.com">
          <Headset size={18} /> Поддержка
        </a>
      </section>
    </main>
  );
}

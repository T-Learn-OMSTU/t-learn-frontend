import { useState, type FormEvent } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowRight, Globe, Headset, Languages, Mail } from "lucide-react";
import { isApiConfigured } from "@/shared/api/client";
import { sendOtp } from "../api/authApi";
import { useAuthStore } from "../store/authStore";

export function LoginPage() {
  const [email, setEmail] = useState("");
  const [error, setError] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const setPendingOtp = useAuthStore((state) => state.setPendingOtp);

  async function submit(event: FormEvent) {
    event.preventDefault();
    setError("");
    setIsLoading(true);
    const trimmedEmail = email.trim();

    try {
      if (isApiConfigured()) {
        const result = await sendOtp(trimmedEmail);
        const now = Date.now();
        setPendingOtp({
          email: trimmedEmail,
          requestId: result.requestId,
          retryAfterAt: now + result.retryAfter * 1000,
          expiresAt: now + result.expiresIn * 1000,
          demoMode: false,
        });
      } else {
        // Локальный демонстрационный режим, когда VITE_API_URL не задан.
        setPendingOtp({
          email: trimmedEmail,
          requestId: null,
          retryAfterAt: null,
          expiresAt: null,
          demoMode: true,
        });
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

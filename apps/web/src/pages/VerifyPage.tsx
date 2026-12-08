import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, ArrowRight, Clock } from "lucide-react";

const DEMO_CODE = "171717";

export function VerifyPage() {
  const navigate = useNavigate();
  const [codeDigits, setCodeDigits] = useState(["", "", "", "", "", ""]);
  const code = codeDigits.join("");
  const [notice, setNotice] = useState("");
  const email = sessionStorage.getItem("demo-email") || "alex@company.com";

  useEffect(() => {
    if (!notice) return;

    const timeoutId = window.setTimeout(() => setNotice(""), 3000);
    return () => window.clearTimeout(timeoutId);
  }, [notice]);

  function updateDigit(index: number, value: string) {
    const digit = value.replace(/\D/g, "").slice(-1);
    setCodeDigits((currentDigits) =>
      currentDigits.map((currentDigit, currentIndex) =>
        currentIndex === index ? digit : currentDigit,
      ),
    );
  }

  function handleSubmit() {
    if (code === DEMO_CODE) {
      navigate("/learn");
      return;
    }

    setNotice("Для демонстрации используйте код 171717");
  }

  return (
    <main className="verify-page">
      {notice && <div className="demo-notice" role="status">{notice}</div>}

      <button className="back-button" onClick={() => navigate("/login")} aria-label="Назад">
        <ArrowLeft />
      </button>
      <span className="step-pill verify-step"><i />Шаг 2 из 2</span>

      <section className="verify-content">
        <h1>Введите код</h1>
        <p>
          Для демонстрации используйте код <strong>171717</strong>.
          <br />Адрес для примера: <strong>{email}</strong>
          <br />
          <button className="text-link" onClick={() => navigate("/login")}>Изменить</button>
        </p>

        <div className="code-inputs">
          {Array.from({ length: 6 }, (_, index) => (
            <input
              key={index}
              aria-label={`Цифра ${index + 1}`}
              inputMode="numeric"
              maxLength={1}
              value={codeDigits[index]}
              onChange={(event) => updateDigit(index, event.target.value)}
            />
          ))}
        </div>

        <p className="resend">
          <Clock size={19} />
          Повторная отправка станет доступна после подключения Backend
        </p>
        <button
          className="text-link resend-link"
          onClick={() => setNotice("Демонстрационная функция — Backend пока не подключён")}
        >
          Отправить код ещё раз
        </button>
      </section>

      <button className="primary verify-submit" onClick={handleSubmit}>
        Войти <ArrowRight />
      </button>
    </main>
  );
}

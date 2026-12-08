import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Globe, Languages, Mail, Headset, ArrowRight } from "lucide-react";

export function LoginPage() {
  const [email, setEmail] = useState("");
  const navigate = useNavigate();
  function submit(e: React.FormEvent) {
    e.preventDefault();
    if (email.includes("@")) {
      sessionStorage.setItem("demo-email", email);
      navigate("/verify");
    }
  }
  return <main className="auth-page">
    <div className="auth-glow"/>
    <section className="auth-panel">
      <div className="auth-top"><span className="step-pill"><i/>Шаг 1 из 2</span><span className="language"><Globe size={21}/> RU</span></div>
      <div className="auth-center">
        <div className="auth-logo">T<span><Languages size={21}/></span></div>
        <h1>Вход в T-English</h1>
        <p>Введите рабочую почту. Для демонстрации отправка письма не выполняется.</p>
        <form onSubmit={submit}>
          <label className="email-field"><Mail/><input type="email" placeholder="name@company.com" value={email} onChange={e=>setEmail(e.target.value)} required/></label>
          <button className="primary auth-submit">Получить код <ArrowRight/></button>
        </form>
      </div>
      <a className="support-link" href="mailto:support@example.com"><Headset size={18}/> Поддержка</a>
    </section>
  </main>;
}

import React, { useState } from "react";
import { questions } from "./questions";
import "./App.css";

const API_URL = import.meta.env.VITE_API_URL || "";

function Welcome({ onStart }) {
  const campaign = new URLSearchParams(window.location.search).get("campaign");
  return (
    <div className="text-center opacity-0 animate-[fadeIn_0.5s_ease-out_forwards]">
      <h1 className="text-4xl font-extrabold mb-2 bg-gradient-to-r from-blue-400 to-purple-500 bg-clip-text text-transparent">
        🌍 Trắc nghiệm Văn hóa
      </h1>
      <p className="text-gray-600 mb-4 font-medium tracking-wide">Công ty Cổ phần Tư vấn Giáo dục và Định cư HT Đại Dương</p>
      {campaign && (
        <div className="inline-block text-xs px-3 py-1 rounded-full bg-gray-200 border border-gray-300 text-gray-700 mb-4">
          Mã sự kiện: {campaign}
        </div>
      )}
      <div className="bg-gray-100 p-6 rounded-3xl mb-8 border border-gray-200 backdrop-blur-sm">
        <ul className="text-left space-y-3 text-gray-700">
          <li className="flex items-center gap-2">
            <span className="bg-blue-100 text-blue-600 p-1 rounded-full text-xs">✓</span>
            Gồm 15 câu hỏi trắc nghiệm
          </li>
          <li className="flex items-center gap-2">
            <span className="bg-blue-500/20 text-blue-400 p-1 rounded-full text-xs">✓</span>
            Đạt 10/15 câu để nhận quà
          </li>
          <li className="flex items-center gap-2">
            <span className="bg-blue-500/20 text-blue-400 p-1 rounded-full text-xs">✓</span>
            Thời gian không giới hạn
          </li>
        </ul>
      </div>
      <button 
        onClick={onStart} 
        className="w-full bg-gradient-to-r from-blue-600 to-blue-500 hover:from-blue-500 hover:to-blue-400 py-4 rounded-2xl font-bold text-lg shadow-lg shadow-blue-500/20 transition-all active:scale-95"
      >
        Bắt đầu chơi
      </button>
    </div>
  );
}

function Quiz({ current, score, questions, onAnswer }) {
  const [selected, setSelected] = useState(null);
  const [isCorrect, setIsCorrect] = useState(null);
  const progress = ((current) / questions.length) * 100;

  const handleSelect = (index) => {
    if (selected !== null) return;
    
    setSelected(index);
    const correct = index === questions[current].answer;
    setIsCorrect(correct);
    
    setTimeout(() => {
      onAnswer(correct);
      setSelected(null);
      setIsCorrect(null);
    }, 800);
  };

  return (
    <div className="opacity-0 animate-[slideIn_0.3s_ease-out_forwards]">
      <div className="flex justify-between items-end mb-4">
        <div>
          <span className="text-blue-400 font-bold text-2xl">{(current + 1).toString().padStart(2, '0')}</span>
          <span className="text-gray-500 ml-1">/ {questions.length}</span>
        </div>
        <div className="text-right">
          <span className="text-gray-400 text-sm block">Điểm hiện tại</span>
          <span className="font-bold text-xl">{score}</span>
        </div>
      </div>

      <div className="w-full bg-gray-800 h-2 rounded-full mb-8 overflow-hidden">
        <div 
          className="bg-blue-500 h-full transition-all duration-300 ease-out"
          style={{ width: `${progress}%` }}
        ></div>
      </div>

      <div className="bg-green-500 p-6 rounded-3xl mb-6 border border-green-400 min-h-[120px] flex items-center justify-center text-center shadow-xl">
        <h2 className="text-xl font-semibold leading-relaxed text-gray-900">
          {questions[current].question}
        </h2>
      </div>

      <div className="flex flex-col gap-3">
        {questions[current].options.map((opt, i) => {
          let bgColor = "bg-white hover:bg-gray-100 border-gray-300 text-gray-900 shadow-md";
          if (selected === i) {
            bgColor = isCorrect ? "bg-green-500 border-green-400 shadow-lg shadow-green-500/20 text-white" : "bg-red-500 border-red-400 shadow-lg shadow-red-500/20 text-white";
          } else if (selected !== null && i === questions[current].answer) {
            bgColor = "bg-green-200 border-green-300 text-gray-900";
          }

          return (
            <button
              key={i}
              onClick={() => handleSelect(i)}
              disabled={selected !== null}
              className={`${bgColor} w-full block p-4 rounded-2xl text-left border-2 transition-all duration-200 font-medium flex justify-between items-center group active:scale-95 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-400`}
            >
              <span className="text-base md:text-lg">{opt}</span>
              {selected === i && (
                <span className="text-xl">{isCorrect ? "✅" : "❌"}</span>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}

function Result({ score, questions, onRestart }) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [sent, setSent] = useState(() => !!localStorage.getItem("htquiz_sent"));
  const [loading, setLoading] = useState(false);
  
  const isEligible = score >= 10;

  const sendData = async () => {
    if (!name.trim() || !phone.trim()) {
      alert("Vui lòng nhập đầy đủ thông tin");
      return;
    }

    if (!/^[0-9]{9,11}$/.test(phone)) {
      alert("Số điện thoại không hợp lệ (9-11 chữ số)");
      return;
    }

    if (!API_URL) {
      setSent(true);
      localStorage.setItem("htquiz_sent", "1");
      return;
    }

    setLoading(true);
    try {
      const campaign = new URLSearchParams(window.location.search).get("campaign") || "HT-Quiz";
      const id =
        typeof crypto !== "undefined" && crypto.randomUUID
          ? crypto.randomUUID()
          : `id_${Date.now()}`;
      await fetch(API_URL, {
        method: "POST",
        mode: "no-cors",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          id,
          name,
          phone,
          score,
          total: questions.length,
          passed: score >= 10,
          campaign,
          ts: new Date().toISOString(),
          ua: typeof navigator !== "undefined" ? navigator.userAgent : "",
          ref: typeof document !== "undefined" ? document.referrer : ""
        }),
      });
      setSent(true);
      localStorage.setItem("htquiz_sent", "1");
    } catch {
      alert("Có lỗi xảy ra khi gửi thông tin. Vui lòng thử lại.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="text-center opacity-0 animate-[fadeIn_0.5s_ease-out_forwards]">
      <div className="mb-6">
        <div className="inline-block p-4 rounded-full bg-gray-800 mb-4 shadow-inner">
          <span className="text-5xl">{isEligible ? "🏆" : "💪"}</span>
        </div>
        <h2 className="text-3xl font-bold mb-2">Kết quả của bạn</h2>
        <p className="text-gray-600">Bạn đã hoàn thành bài trắc nghiệm</p>
      </div>

      <div className="bg-gray-100 p-6 rounded-3xl mb-8 border border-gray-200">
        <div className="text-5xl font-black mb-2 text-blue-600">{score}<span className="text-2xl text-gray-600 ml-1">/ {questions.length}</span></div>
        <p className={`font-semibold ${isEligible ? "text-green-600" : "text-orange-600"}`}>
          {isEligible ? "🎉 Chúc mừng! Bạn đủ điều kiện nhận quà." : "Tiếc quá! Bạn cần 10 câu đúng để nhận quà."}
        </p>
      </div>

      {isEligible && (
        <div className="space-y-4 mb-8">
          {!sent ? (
            <div className="bg-blue-100 p-6 rounded-3xl border border-blue-200">
              <h3 className="text-lg font-bold mb-4 text-blue-700 text-left">Thông tin nhận quà</h3>
              <div className="space-y-3">
                <input
                  placeholder="Họ và tên của bạn"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  className="w-full p-4 rounded-2xl bg-gray-50 border border-gray-300 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition-all text-gray-900 placeholder-gray-400"
                />
                <input
                  placeholder="Số điện thoại liên hệ"
                  type="tel"
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  className="w-full p-4 rounded-2xl bg-gray-50 border border-gray-300 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none transition-all text-gray-900 placeholder-gray-400"
                />
                <button 
                  onClick={sendData} 
                  disabled={loading || sent}
                  className="w-full bg-green-600 hover:bg-green-500 disabled:bg-gray-300 py-4 rounded-2xl font-bold text-lg shadow-lg shadow-green-500/20 transition-all active:scale-95 flex items-center justify-center gap-2"
                >
                  {loading ? (
                    <span className="animate-spin rounded-full h-5 w-5 border-b-2 border-white"></span>
                  ) : "Xác nhận nhận quà"}
                </button>
              </div>
            </div>
          ) : (
            <div className="bg-green-100 p-8 rounded-3xl border border-green-200 opacity-0 animate-[slideInFromBottom_0.5s_ease-out_forwards]">
              <span className="text-4xl block mb-2">✅</span>
              <h3 className="text-xl font-bold text-green-700 mb-1">Đã lưu thông tin!</h3>
              <p className="text-gray-600">Mời bạn đến quầy để nhận quà.</p>
            </div>
          )}
        </div>
      )}

      <button 
        onClick={onRestart} 
        className="w-full bg-gray-200 hover:bg-gray-300 py-4 rounded-2xl font-bold text-lg transition-all active:scale-95 text-gray-800"
      >
        {isEligible ? "Về trang chủ" : "Thử lại lần nữa"}
      </button>
    </div>
  );
}

export default function App() {
  const [start, setStart] = useState(false);
  const [current, setCurrent] = useState(0);
  const [score, setScore] = useState(0);
  const [showResult, setShowResult] = useState(false);

  const handleAnswer = (isCorrect) => {
    if (isCorrect) {
      setScore(s => s + 1);
    }

    const next = current + 1;
    if (next < questions.length) {
      setCurrent(next);
    } else {
      setShowResult(true);
    }
  };

  const restart = () => {
    setStart(false);
    setCurrent(0);
    setScore(0);
    setShowResult(false);
  };

  return (
    <div className="quiz-shell min-h-screen flex items-center justify-center bg-white text-gray-900 px-4 py-8 selection:bg-blue-500/30">
      <div className="quiz-card w-full max-w-md relative">
        <div className="quiz-orb quiz-orb-left absolute -top-24 -left-24 w-64 h-64 bg-blue-600/10 rounded-full blur-3xl -z-10"></div>
        <div className="quiz-orb quiz-orb-right absolute -bottom-24 -right-24 w-64 h-64 bg-purple-600/10 rounded-full blur-3xl -z-10"></div>

        {!start ? (
          <Welcome onStart={() => setStart(true)} />
        ) : showResult ? (
          <Result score={score} questions={questions} onRestart={restart} />
        ) : (
          <Quiz 
            current={current} 
            score={score} 
            questions={questions} 
            onAnswer={handleAnswer} 
          />
        )}
      </div>
    </div>
  );
}

import { useEffect, useRef, useState } from "react";
import type { QuizResult, TypeKey } from "./lib/types";
import { QUESTIONS, TYPE_PROFILES, computeResult } from "./lib/quiz";
import { downloadCanvas, renderResultCard } from "./lib/card";

type Stage = "intro" | "quiz" | "result";

const PRICE = 990;
const TYPE_ORDER: TypeKey[] = ["collector", "closer", "builder", "finisher"];

export default function App() {
  const [stage, setStage] = useState<Stage>("intro");
  const [step, setStep] = useState(0);
  const [answers, setAnswers] = useState<TypeKey[]>([]);
  const [result, setResult] = useState<QuizResult | null>(null);
  const [paid, setPaid] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [checked, setChecked] = useState<number[]>([]);
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    if (stage === "result" && result && canvasRef.current) {
      renderResultCard(canvasRef.current, result);
    }
  }, [stage, result]);

  function start() {
    setStage("quiz");
    setStep(0);
    setAnswers([]);
  }

  function choose(type: TypeKey) {
    const next = [...answers, type];
    setAnswers(next);
    if (step + 1 < QUESTIONS.length) {
      setStep(step + 1);
    } else {
      setResult(computeResult(next));
      setStage("result");
    }
  }

  function restart() {
    setStage("intro");
    setPaid(false);
    setCheckoutOpen(false);
    setResult(null);
    setChecked([]);
  }

  function share() {
    if (!result) return;
    const text = `나의 사이드프로젝트 생존유형: ${result.profile.emoji} ${result.profile.name}\n"${result.profile.oneLine}"\n\n작심삼일 유형테스트로 확인해보세요.`;
    navigator.clipboard?.writeText(text).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    });
  }

  function saveImage() {
    if (!canvasRef.current) return;
    downloadCanvas(canvasRef.current, `작심삼일-${result?.profile.name ?? "결과"}.png`);
  }

  function toggleCheck(i: number) {
    setChecked((prev) => (prev.includes(i) ? prev.filter((x) => x !== i) : [...prev, i]));
  }

  return (
    <main>
      <header className="shell top">
        <div className="brand">
          <span className="brand-mark">3</span>
          <div>
            <strong>작심삼일</strong>
            <small>사이드프로젝트 생존유형 테스트</small>
          </div>
        </div>
      </header>

      {stage === "intro" && (
        <section className="shell intro">
          <p className="eyebrow">8문항 · 1분</p>
          <h1>당신은 왜 항상<br />사이드프로젝트를 접을까?</h1>
          <p className="lead">게임도, 앱도, 사업 아이디어도 항상 어느 순간 접게 된다면 — 이유가 있습니다. 8개 질문으로 당신의 생존유형과 실제로 막히는 지점을 진단합니다.</p>
          <button className="button primary big" type="button" onClick={start}>테스트 시작하기</button>
          <div className="type-preview">
            {TYPE_ORDER.map((k) => <span key={k}>{TYPE_PROFILES[k].emoji}</span>)}
          </div>
        </section>
      )}

      {stage === "quiz" && (
        <section className="shell quiz">
          <div className="progress-track"><i style={{ width: `${((step) / QUESTIONS.length) * 100}%` }} /></div>
          <p className="q-count">{step + 1} / {QUESTIONS.length}</p>
          <h2 key={step}>{QUESTIONS[step].prompt}</h2>
          <div className="options">
            {QUESTIONS[step].options.map((opt) => (
              <button key={opt.text} className="option" type="button" onClick={() => choose(opt.type)}>{opt.text}</button>
            ))}
          </div>
        </section>
      )}

      {stage === "result" && result && (
        <section className="shell result">
          <p className="eyebrow">당신의 생존유형</p>
          <div className="result-hero">
            <span className="result-emoji">{result.profile.emoji}</span>
            <h1>{result.profile.name}</h1>
            <p className="one-line">"{result.profile.oneLine}"</p>
          </div>

          <article className="panel score-panel">
            <h3>4가지 유형 중 나의 분포</h3>
            <div className="score-bars">
              {TYPE_ORDER.map((k) => {
                const t = TYPE_PROFILES[k];
                const pct = result.totalAnswered ? Math.round((result.scores[k] / result.totalAnswered) * 100) : 0;
                return (
                  <div className="score-row" key={k}>
                    <span className="score-label">{t.emoji} {t.name}</span>
                    <span className="score-bar"><i style={{ width: `${pct}%`, background: t.color }} /></span>
                    <strong style={{ color: t.color }}>{pct}%</strong>
                  </div>
                );
              })}
            </div>
          </article>

          <article className="panel">
            <h3>특징</h3>
            <p>{result.profile.description}</p>
          </article>
          <article className="panel hurdle">
            <h3>당신이 걸려 넘어지는 지점</h3>
            <p>{result.profile.hurdle}</p>
          </article>
          <article className="panel free">
            <h3>지금 바로 해볼 것 (무료)</h3>
            <p>{result.profile.freeStrategy}</p>
          </article>

          <article className="panel card-panel">
            <h3>결과 카드 이미지</h3>
            <canvas ref={canvasRef} className="result-canvas" />
            <button className="button primary" type="button" onClick={saveImage}>이미지로 저장하기</button>
          </article>

          {!paid ? (
            <article className="paywall">
              <div>
                <h3>극복 전략 3가지 + 7일 실행 체크리스트</h3>
                <p>같은 유형이 완주하는 데 실제로 도움 된 구체적 전략과, 오늘부터 하나씩 체크할 수 있는 7일 실행 리스트를 함께 드립니다.</p>
              </div>
              <div className="paywall-action">
                <strong>{PRICE.toLocaleString()}원</strong>
                <button className="button primary" type="button" onClick={() => setCheckoutOpen(true)}>테스트 결제로 잠금 해제</button>
                <small>결제 기능 데모 — 실제 PG 미연동, 과금되지 않습니다</small>
                {checkoutOpen && (
                  <div className="mock-checkout">
                    <span className="mock-badge">TEST MODE</span>
                    <p>실제 카드·계좌 정보를 입력하지 않습니다. 아래 버튼은 결제 연동 지점을 보여주는 데모입니다.</p>
                    <div className="mock-actions">
                      <button className="button primary" type="button" onClick={() => { setPaid(true); setCheckoutOpen(false); }}>결제 확인(테스트)</button>
                      <button className="text-link" type="button" onClick={() => setCheckoutOpen(false)}>취소</button>
                    </div>
                  </div>
                )}
              </div>
            </article>
          ) : (
            <>
              <article className="panel paid-strategies">
                <h3>극복 전략 3가지</h3>
                <ol>
                  {result.profile.paidStrategies.map((s, i) => <li key={i}>{s}</li>)}
                </ol>
              </article>
              <article className="panel checklist-panel">
                <h3>7일 실행 체크리스트 ({checked.length}/7)</h3>
                <div className="progress-track"><i style={{ width: `${(checked.length / 7) * 100}%`, background: result.profile.color }} /></div>
                <div className="checklist">
                  {result.profile.checklist.map((item, i) => (
                    <button key={i} type="button" className={checked.includes(i) ? "check-row checked" : "check-row"} onClick={() => toggleCheck(i)}>
                      <span>{checked.includes(i) ? "✓" : i + 1}</span>
                      <p>{item}</p>
                    </button>
                  ))}
                </div>
                {checked.length === 7 && <p className="done-note">7일 완료! 이 상태로 결과 카드를 다시 저장해서 남겨두세요.</p>}
              </article>
            </>
          )}

          <div className="result-actions">
            <button className="button primary" type="button" onClick={share}>{copied ? "복사됐어요!" : "결과 텍스트 공유"}</button>
            <button className="text-link" type="button" onClick={restart}>다시 테스트하기</button>
          </div>
        </section>
      )}

      <footer className="shell foot">
        <p>이 진단은 재미와 자기이해를 위한 참고 자료이며, 전문적 진단을 대신하지 않습니다.</p>
      </footer>
    </main>
  );
}

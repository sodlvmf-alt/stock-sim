/** 검색엔진·방문자용 소개 (투자 권유·주식추천 아님) */
export default function SeoIntro() {
  return (
    <section className="mt-8 rounded-2xl border border-slate-200 bg-white p-5 text-sm leading-relaxed text-slate-600 shadow-sm">
      <h2 className="text-base font-semibold text-slate-900">
        FomoSim — 무료 주식 모의투자 · 종목 연습
      </h2>
      <p className="mt-2">
        FomoSim은 <strong>주식</strong>·<strong>종목</strong> 매매를 가상머니로
        연습하는 <strong>모의투자 시뮬레이터</strong>입니다. 국내 대표 종목
        10개로 매수·매도를 익히고, TSLL·TSLA 등 과거 구간 수익 시뮬레이션과
        차트로 손익을 확인할 수 있습니다.
      </p>
      <p className="mt-2">
        본 서비스는 <strong>주식추천</strong>·투자 자문이 아니며, 특정 종목
        매수·매도를 권유하지 않습니다. 교육·연습 목적의 시뮬레이션만
        제공합니다. 실제 투자 결정은 본인 책임이며, 손익은 보장되지 않습니다.
      </p>
    </section>
  );
}

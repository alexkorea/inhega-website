// INHE-JA-AI-1202(2026-12-02) — '○○ 설립 대행' 질문용 직답 블록. 원고 정본 content/agency-answers/<lang>/<id>.json (이 파일은 읽기만).
// 지금은 ja 사단법인 1개뿐(/ja 홈 + /ja/services/nonprofit). 다른 언어·업무로 넓히려면 보스 승인 후(범위 확장 사전 승인 규칙).
import jaNonprofit from '@/content/agency-answers/ja/nonprofit.json'

export interface AgencyAnswer {
  id: string
  badge: string
  heading: string
  lead: string[]
  whatHeading: string
  what: string[]
  stepsHeading: string
  steps: { title: string; desc: string }[]
  contactHeading: string
  contact: { name: string; address: string; phone: string; hours: string; langs: string; cta: string; ctaHref: string; more: string; moreHref: string }
  faqHeading: string
  faq: { q: string; a: string }[]
}

const ANSWERS: Record<string, Record<string, AgencyAnswer>> = {
  ja: { nonprofit: jaNonprofit as AgencyAnswer },
}

export function getAgencyAnswer(locale: string, key: string): AgencyAnswer | null {
  return ANSWERS[locale]?.[key] ?? null
}

/** FAQPage mainEntity 항목(화면 글자 그대로). 쪽에 이미 FAQPage 가 있으면 거기에 합친다 — FAQPage 는 쪽마다 하나. */
export function agencyFaqEntities(a: AgencyAnswer) {
  return a.faq.map((f) => ({ '@type': 'Question', name: f.q, acceptedAnswer: { '@type': 'Answer', text: f.a } }))
}

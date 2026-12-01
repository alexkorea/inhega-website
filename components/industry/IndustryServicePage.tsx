// I2 신규 업종 서비스 페이지 — 기존 /services/[slug] 템플릿(히어로·본문·사이드바 CTA)과
// 같은 골격에 원고(content/industry-pages)를 그대로 싣는다. 4언어 라우트가 공용으로 쓴다.
// 화면 문구는 기존 서비스 페이지 템플릿의 라벨을 그대로 옮긴 것이고, 본문은 원고뿐이다.
import IndustryHeroImage, { HERO_TEXT_CLASS } from '@/components/ui/IndustryHeroImage'
import { industryPhotoMeta } from '@/lib/service-card-images'
import Link from 'next/link'
import { ServiceTopicGuides } from '@/components/blog/TopicLinks'
import { Flag } from '@/components/ui/LangFlags'
import type { Metadata } from 'next'
import styles from '@/app/services-slug.module.css'
import { pullLawRefs } from '@/lib/law-refs'
import { INDUSTRY_CARDS } from '@/lib/industry-cards'
// AI-RECO-1103 12절: 항목 추천 블록(핵심 답변·처리 업무·한눈에 보기·상황 질문·용어·사무소 카드) — 원고 content/reco-units
import { FocusPillarTop, FocusPillarGlossary } from '@/components/services/FocusPillar'
import { getPillarView, situationQuestions, pillarServiceJsonLd, pillarGlossaryJsonLd } from '@/lib/focus-pillar-view'
import {
  getIndustryLocales,
  type IndustryLocale,
  type IndustryPage,
} from '@/lib/industry-pages'

const BASE = 'https://inhega.co.kr'

const prefix = (l: IndustryLocale) => (l === 'ko' ? '' : `/${l}`)
const pageUrl = (l: IndustryLocale, slug: string) => `${BASE}${prefix(l)}/services/${slug}`

const UI: Record<IndustryLocale, {
  brand: string
  home: string
  services: string
  back: string
  backHref: string
  badge: string
  heroPrimary: { label: string; href: string }
  heroSecondary: { label: string; href: string }
  country: string
  langs: string
}> = {
  ko: {
    brand: '유선행정사사무소', home: '홈', services: '서비스', back: '모든 서비스', backHref: '/services',
    badge: '업종별 인허가',
    heroPrimary: { label: '견적 문의하기', href: '/quote' },
    heroSecondary: { label: '상담', href: '/contact' },
    country: '대한민국', langs: '다른 언어',
  },
  en: {
    brand: 'YouSun Administrative Agency', home: 'Home', services: 'Services', back: 'All Services', backHref: '/en/services',
    badge: 'Industry Licensing',
    heroPrimary: { label: 'Consultation', href: '/en/contact' },
    heroSecondary: { label: 'Get a Quote', href: '/en/contact' },
    country: 'Republic of Korea', langs: 'Other Languages',
  },
  zh: {
    brand: 'YouSun Administrative Agency', home: '首页', services: '服务', back: '所有服务', backHref: '/zh/services',
    badge: '行业许可',
    heroPrimary: { label: '咨询', href: '/zh/contact' },
    heroSecondary: { label: '获取报价', href: '/zh/contact' },
    country: '大韩民国', langs: '其他语言',
  },
  ja: {
    brand: 'YouSun Administrative Agency', home: 'ホーム', services: 'サービス', back: 'すべてのサービス', backHref: '/ja/services',
    badge: '業種別許認可',
    heroPrimary: { label: 'ご相談', href: '/ja/contact' },
    heroSecondary: { label: '見積もり依頼', href: '/ja/contact' },
    country: '大韓民国', langs: '他の言語',
  },
}

const LANG_LINKS: { l: IndustryLocale; label: string }[] = [
  { l: 'ko', label: '한국어' },
  { l: 'en', label: 'English' },
  { l: 'zh', label: '中文' },
  { l: 'ja', label: '日本語' },
]

export function industryMetadata(page: IndustryPage): Metadata {
  const { slug, lang } = page
  const locales = getIndustryLocales(slug)
  const languages: Record<string, string> = {}
  // 1SEO 3장(11-12): 중국어 간체 hreflang 은 'zh-Hans'(폴더·URL 은 /zh 그대로)
  for (const l of locales) languages[l === 'zh' ? 'zh-Hans' : l] = pageUrl(l, slug)
  languages['x-default'] = pageUrl('ko', slug)
  const photo = industryPhotoMeta(slug, lang, page.h1)
  const desc = page.metaDescription ?? page.lead
  return {
    title: page.title,
    description: desc,
    alternates: { canonical: pageUrl(lang, slug), languages },
    openGraph: {
      title: page.title,
      description: desc,
      url: pageUrl(lang, slug),
      images: [photo.og],
    },
    twitter: {
      card: 'summary_large_image',
      title: page.title,
      description: desc,
      images: [photo.og.url],
    },
  }
}

// BEYE-1007-FIX #14: 원고 상담 문장 끝 '상담 문의: /contact' 의 날 경로를 화면에 싣지 않고 '상담 문의하기' 버튼으로 바꾼다.
const CTA_BUTTON: Record<IndustryLocale, string> = {
  ko: '상담 문의하기',
  en: 'Contact us',
  zh: '立即咨询',
  ja: 'お問い合わせ',
}
function CtaText({ text, lang }: { text: string; lang: IndustryLocale }) {
  const m = text.match(/^(.*?)\s*(?:상담 문의|Contact|咨询|お問い合わせ)\s*[:：]\s*(\/(?:[a-z]{2}\/)?contact)$/)
  if (!m) return <p>{text}</p>
  return (
    <>
      <p>{m[1]}</p>
      {/* p 안에 두면 본문 링크 색(globals.css .svc-overview-content p a)이 버튼 글자를 배경색으로 덮는다 */}
      <div style={{ marginBottom: '1rem' }}><Link href={m[2]} className="btn btn-primary">{CTA_BUTTON[lang]}</Link></div>
    </>
  )
}

/** 단계 카드 번호 ①~⑩ */
const CIRCLED = ['①', '②', '③', '④', '⑤', '⑥', '⑦', '⑧', '⑨', '⑩']

export default function IndustryServicePage({ page }: { page: IndustryPage }) {
  const { slug, lang } = page
  const ui = UI[lang]
  const url = pageUrl(lang, slug)
  const otherLangs = LANG_LINKS.filter((x) => x.l !== lang && getIndustryLocales(slug).includes(x.l))
  const photo = industryPhotoMeta(slug, lang, page.h1)
  // NOCITE-ALL-4: 본문·FAQ 의 순수 조문 괄호는 화면에서 뺀다(ko 원고만 해당). 근거 법령 접기·공식 기준 인용(citations)은 싣지 않는다.
  const refs: string[] = []
  const pull = (t: string) => (lang === 'ko' ? pullLawRefs(t, refs) : t)
  const lead = pull(page.lead)
  const summary = page.summary.map(pull)
  const sections = page.sections.map((s) => ({ h2: s.h2, body: pull(s.body) }))
  const faqs = page.faq.map((f) => ({ q: pull(f.q), a: pull(f.a) }))

  // 12절: 원고가 있으면 Service 는 @id·provider(@id 참조)·hasOfferCatalog 노드, FAQPage 는 원고 FAQ + 상황 질문 한 개, DefinedTermSet 추가.
  const pillar = getPillarView(lang, slug)
  const serviceJsonLd = pillar ? pillarServiceJsonLd(pillar, { name: page.h1, description: page.lead, url, image: photo.jsonLd }) : {
    '@context': 'https://schema.org',
    '@type': 'Service',
    name: page.h1,
    description: page.lead,
    provider: {
      '@type': 'ProfessionalService',
      name: ui.brand,
      telephone: '02-325-8222',
      url: `${BASE}${prefix(lang)}`,
    },
    areaServed: { '@type': 'Country', name: ui.country },
    url,
    image: photo.jsonLd,
  }
  const glossaryJsonLd = pillar ? pillarGlossaryJsonLd(pillar, url) : null
  const faqJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: [
      ...faqs.map((f) => ({
        '@type': 'Question',
        name: f.q,
        acceptedAnswer: { '@type': 'Answer', text: f.a },
      })),
      ...(pillar ? situationQuestions(pillar) : []),
    ],
  }
  const breadcrumbJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: [
      { '@type': 'ListItem', position: 1, name: ui.home, item: `${BASE}${prefix(lang)}` },
      { '@type': 'ListItem', position: 2, name: ui.services, item: `${BASE}${prefix(lang)}/services` },
      { '@type': 'ListItem', position: 3, name: page.h1, item: url },
    ],
  }

  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(serviceJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }} />
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }} />
      {glossaryJsonLd && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(glossaryJsonLd) }} />}
      {/* zh/ja 는 keep-all 이면 공백 없는 문장이 줄바꿈되지 않아 390px 에서 히어로가 넘친다 */}
      <div style={{ paddingTop: '72px', ...(lang === 'zh' || lang === 'ja' ? { wordBreak: 'normal' as const } : {}) }}>
        {/* Hero */}
        <section className={styles.hero}>
          {/* 업종 사진 원본 800·1200·2000w + 글 뒤만 어둡게(INH-CARD-CLEAR) — components/ui/IndustryHeroImage */}
          <IndustryHeroImage slug={slug} alt={photo.alt} />
          <div className={`container ${HERO_TEXT_CLASS}`} style={{ position: 'relative', zIndex: 1 }}>
            <div style={{ marginBottom: '1rem' }}>
              <Link href={ui.backHref} style={{ fontSize: '0.8125rem', color: 'rgba(255,255,255,0.85)', display: 'inline-flex', alignItems: 'center', gap: '0.375rem', minHeight: '24px' }}>
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M19 12H5M12 5l-7 7 7 7"/></svg>
                {ui.back}
              </Link>
            </div>
            <span className="badge badge-white" style={{ marginBottom: '0.75rem' }}>{ui.badge}</span>
            <h1 style={{ fontFamily: 'var(--font-serif)', fontSize: 'clamp(2rem,4vw,3.5rem)', fontWeight: 700, color: 'white', lineHeight: 1.15, marginBottom: '1rem' }}>
              {page.h1}
            </h1>
            <p style={{ fontSize: '1.0625rem', color: 'rgba(255,255,255,0.88)', maxWidth: '60ch', lineHeight: 1.8 }}>
              {lead}
            </p>
            <div style={{ marginTop: '1.25rem', display: 'flex', gap: '1rem', flexWrap: 'wrap' }}>
              <Link href={ui.heroPrimary.href} className="btn btn-primary btn-lg">{ui.heroPrimary.label}</Link>
              <Link href={ui.heroSecondary.href} className="btn btn-outline-white">{ui.heroSecondary.label}</Link>
            </div>
          </div>
        </section>

        <div style={{ background: 'var(--cream)', padding: 'var(--section-py-md) 0' }}>
          <div className="container">
            <div className={styles.contentGrid}>
              {/* Main Content — minWidth:0: 1fr 트랙 블로아웃 방지 */}
              <div style={{ minWidth: 0 }}>
                <FocusPillarTop slug={slug} locale={lang} />
                <section className="svc-overview-content" style={{ marginBottom: 'var(--block-gap)' }}>
                  <div className="svc-highlight">
                    <p style={{ fontWeight: 700, marginBottom: '0.5rem' }}>{page.summaryLabel}</p>
                    <ul style={{ margin: '0 0 0 1.25rem' }}>
                      {summary.map((s) => <li key={s}>{s}</li>)}
                    </ul>
                  </div>
                  {page.keyTable && (
                    <div id="svc-key-table">
                      <h2>{page.keyTable.heading}</h2>
                      <div style={{ overflowX: 'auto' }}>
                        <table>
                          <thead><tr><th scope="col">{page.keyTable.head[0]}</th><th scope="col">{page.keyTable.head[1]}</th></tr></thead>
                          <tbody>
                            {page.keyTable.rows.map(([k, v]) => <tr key={k}><th scope="row">{k}</th><td>{v}</td></tr>)}
                          </tbody>
                        </table>
                      </div>
                    </div>
                  )}
                  {sections.map((s) => {
                    // QA1102 B-7: 서류·절차 절은 체크리스트·단계 카드로(lib/industry-cards, 원고 문장 그대로). 없으면 원래 글.
                    const cards = lang === 'ko' ? INDUSTRY_CARDS[slug] : undefined
                    if (cards?.docs && cards.docs.h2 === s.h2) {
                      return (
                        <div key={s.h2}>
                          <h2>{s.h2}</h2>
                          <ul className="svc-checklist">
                            {cards.docs.items.map((d) => <li key={d}>{d}</li>)}
                          </ul>
                          {cards.docs.note && <p className="svc-card-note">{cards.docs.note}</p>}
                        </div>
                      )
                    }
                    if (cards?.steps && cards.steps.h2 === s.h2) {
                      return (
                        <div key={s.h2}>
                          <h2>{s.h2}</h2>
                          {/* QA1107 #2: 식품제조가공업 '처리 프로세스' 와 같은 세로 단계 카드(①~⑤) */}
                          <ol className="svc-steps-v" style={{ listStyle: 'none', margin: '1rem 0 0', padding: 0, display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                            {cards.steps.items.map((st, i) => (
                              <li key={st.title} style={{ display: 'flex', gap: '1.25rem', alignItems: 'flex-start', background: 'var(--white)', borderRadius: '12px', padding: '1.25rem 1.5rem', border: '1px solid var(--border)', margin: 0 }}>
                                <span aria-hidden="true" style={{ width: '40px', display: 'flex', justifyContent: 'center', fontSize: '2rem', lineHeight: 1, fontWeight: 700, color: 'var(--navy)', flexShrink: 0 }}>{CIRCLED[i] ?? i + 1}</span>
                                <span style={{ minWidth: 0 }}>
                                  <span style={{ display: 'block', fontWeight: 700, color: 'var(--charcoal)', marginBottom: st.desc ? '0.25rem' : 0 }}>{st.title}</span>
                                  {st.desc && <span style={{ display: 'block', fontSize: '0.875rem', color: 'var(--slate)', lineHeight: 1.6 }}>{st.desc}</span>}
                                </span>
                              </li>
                            ))}
                          </ol>
                          {cards.steps.note && <p className="svc-card-note">{cards.steps.note}</p>}
                        </div>
                      )
                    }
                    return (
                      <div key={s.h2}>
                        <h2>{s.h2}</h2>
                        {s.body.split(/\n\n+/).map((p, i) => <p key={i}>{p}</p>)}
                      </div>
                    )
                  })}
                </section>

                {/* FAQ */}
                <section id="svc-faq" style={{ marginBottom: 'var(--block-gap)' }}>
                  <div style={{ marginBottom: '2rem' }}>
                    <span className="badge badge-navy text-label">FAQ</span>
                    <h2 className="text-h2" style={{ marginTop: '0.75rem', color: 'var(--charcoal)' }}>{page.faqHeading}</h2>
                    <span className="accent-line" style={{ marginTop: '0.75rem' }} />
                  </div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    {faqs.map((faq) => (
                      <div key={faq.q} style={{ background: 'var(--white)', borderRadius: '12px', padding: '1.5rem', border: '1px solid var(--border)' }}>
                        <p style={{ fontWeight: 700, color: 'var(--navy)', marginBottom: '0.625rem' }}>Q. {faq.q}</p>
                        <p style={{ fontSize: '0.9rem', color: 'var(--slate)', lineHeight: 1.7 }}>A. {faq.a}</p>
                      </div>
                    ))}
                  </div>
                </section>
                <FocusPillarGlossary slug={slug} locale={lang} />
                {/* INHEGA-1111 B-2: ko 만 — 이 업무로 묶인 블로그 글(lib/blog-topic-map.ts), 원고 '관련 페이지'에 이미 있는 글은 뺀다 */}
                {lang === 'ko' && <ServiceTopicGuides href={`/services/${slug}`} exclude={page.related.map((r) => r.url)} />}

                {/* 관련 페이지 · 상담 안내 */}
                <section className="svc-overview-content">
                  {/* QA1102 B-8: 그 언어판이 있는 관련 페이지가 없으면(번역 원고 related: []) 제목만 남기지 않는다. */}
                  {page.related.length > 0 && (
                    <>
                      <h2>{page.relatedHeading}</h2>
                      <ul>
                        {page.related.map((r) => (
                          <li key={r.url}><Link href={r.url} style={{ color: 'var(--burgundy)', textDecoration: 'underline', textUnderlineOffset: '2px' }}>{r.text}</Link></li>
                        ))}
                      </ul>
                    </>
                  )}
                  <h2>{page.ctaHeading}</h2>
                  <CtaText text={page.cta} lang={lang} />
                </section>
              </div>

              {/* Sidebar — 기존 서비스 페이지 CTA 카드 그대로 */}
              <aside style={{ position: 'sticky', top: '6rem' }}>
                {/* QA1107 #2: 식품제조가공업 쪽 사이드바와 같은 남색 '필요 서류' 박스 — lib/industry-cards 의 docs 가 있는 ko 쪽만 */}
                {lang === 'ko' && INDUSTRY_CARDS[slug]?.docs && (
                  <div className="industry-docs-box" style={{ background: 'var(--navy)', borderRadius: '16px', padding: '2rem', marginBottom: '1.5rem', color: 'white' }}>
                    <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.125rem', marginBottom: '1.25rem' }}>필요 서류</h3>
                    <ul style={{ listStyle: 'none', margin: 0, padding: 0, display: 'flex', flexDirection: 'column', gap: '0.625rem' }}>
                      {INDUSTRY_CARDS[slug]!.docs!.items.map((d) => (
                        <li key={d} style={{ display: 'flex', alignItems: 'flex-start', gap: '0.625rem', fontSize: '0.875rem', color: 'rgba(255,255,255,0.78)', lineHeight: 1.5 }}>
                          <svg aria-hidden="true" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="#e8b4bc" strokeWidth="3" style={{ flexShrink: 0, marginTop: '0.2rem' }}><path d="M20 6 9 17l-5-5" /></svg>
                          {d}
                        </li>
                      ))}
                    </ul>
                    <p style={{ fontSize: '0.75rem', color: 'rgba(255,255,255,0.5)', marginTop: '1rem', lineHeight: 1.6 }}>
                      * 사업자 유형에 따라 추가 서류가 필요할 수 있습니다.
                    </p>
                  </div>
                )}
                <SidebarCta lang={lang} />
                {otherLangs.length > 0 && (
                  <div style={{ marginTop: '1.5rem', background: 'var(--cream)', borderRadius: '12px', padding: '1.5rem', border: '1px solid var(--border)' }}>
                    <p style={{ fontSize: '0.8125rem', fontWeight: 600, color: 'var(--charcoal)', marginBottom: '0.75rem' }}>{ui.langs}</p>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem' }}>
                      {otherLangs.map((x) => (
                        <Link key={x.l} href={`${prefix(x.l)}/services/${slug}`} style={{ fontSize: '0.875rem', color: 'var(--slate)', display: 'inline-flex', alignItems: 'center', gap: '0.375rem', minHeight: '28px' }}><Flag lang={x.l} />{x.label}</Link>
                      ))}
                    </div>
                  </div>
                )}
              </aside>
            </div>
          </div>
        </div>
      </div>
    </>
  )
}

function SidebarCta({ lang }: { lang: IndustryLocale }) {
  if (lang === 'ko') {
    return (
      <div className="fade-in delay-3" style={{ background: 'var(--white)', borderRadius: '16px', padding: '2rem', border: '1px solid var(--border)', textAlign: 'center' }}>
        <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.125rem', color: 'var(--charcoal)', marginBottom: '0.75rem' }}>
          지금 바로 시작하세요
        </h3>
        <p style={{ fontSize: '0.875rem', color: 'var(--slate)', marginBottom: '1.5rem', lineHeight: 1.6 }}>
          전문 행정사가 처음부터 끝까지 책임집니다.
        </p>
        <Link href="/quote" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center' }}>
          견적 문의하기
        </Link>
        <p style={{ marginTop: '0.75rem', fontSize: '0.8125rem', color: 'var(--slate)', textAlign: 'center' }}>
          메신저: alexkorea
        </p>
      </div>
    )
  }
  const t = {
    en: { h: 'Consultation', p: 'Speak with a licensed Korean administrative agent. We will assess your situation and provide a clear action plan.', btn: 'Contact Us Now', line: 'Direct Line', hours: 'Mon–Fri 09:30–17:30 KST', msg: 'WeChat / WhatsApp / Kakao / LINE: ' },
    zh: { h: '咨询', p: '与持牌韩国行政士直接沟通，我们将评估您的情况并提供清晰的行动方案。', btn: '立即联系我们', line: '直线电话', hours: '周一至周五 09:30–17:30 (韩国时间)', msg: '微信 / WhatsApp / Kakao / LINE: ' },
    ja: { h: 'ご相談', p: '有資格の韓国行政士が直接対応します。状況を伺い、明確な対応方針をご提案します。', btn: '今すぐお問い合わせ', line: '直通電話', hours: '月〜金 09:30–17:30 (韓国時間)', msg: 'LINE / WeChat / WhatsApp / Kakao: ' },
  }[lang]
  return (
    <div className="fade-in delay-3" style={{ background: 'var(--white)', borderRadius: '16px', padding: '2rem', border: '2px solid var(--burgundy)' }}>
      <h3 style={{ fontFamily: 'var(--font-serif)', fontSize: '1.125rem', color: 'var(--navy)', marginBottom: '0.75rem' }}>{t.h}</h3>
      <p style={{ fontSize: '0.875rem', color: 'var(--slate)', lineHeight: 1.6, marginBottom: '1.25rem' }}>{t.p}</p>
      <Link href={`/${lang}/contact`} className="btn btn-primary" style={{ width: '100%', justifyContent: 'center' }}>{t.btn}</Link>
      <div style={{ marginTop: '1.25rem', paddingTop: '1.25rem', borderTop: '1px solid var(--border)' }}>
        <p style={{ fontSize: '0.8125rem', color: 'var(--slate)', marginBottom: '0.5rem' }}>{t.line}</p>
        <a href="tel:02-325-8222" style={{ fontFamily: 'var(--font-display)', fontSize: '1.25rem', fontWeight: 700, color: 'var(--navy)' }}>02-325-8222</a>
        <p style={{ fontSize: '0.75rem', color: 'var(--slate)', marginTop: '0.25rem' }}>{t.hours}</p>
        <p style={{ fontSize: '0.75rem', color: 'var(--slate)', marginTop: '0.5rem' }}>{t.msg}<strong>alexkorea</strong></p>
      </div>
    </div>
  )
}

/** 기존 서비스 페이지 하단: 원고 '관련 페이지'가 이 페이지를 가리키는 업종 페이지 역링크. */
export function IndustryBacklinks({ pages, heading }: { pages: IndustryPage[]; heading: string }) {
  if (pages.length === 0) return null
  const pre = pages[0].lang === 'ko' ? '' : `/${pages[0].lang}`
  return (
    <section style={{ marginTop: 'var(--block-gap)' }}>
      <div style={{ marginBottom: '1.5rem' }}>
        <h2 className="text-h2" style={{ color: 'var(--charcoal)' }}>{heading}</h2>
        <span className="accent-line" style={{ marginTop: '0.75rem' }} />
      </div>
      <ul style={{ listStyle: 'none', display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
        {pages.map((p) => (
          <li key={p.slug}>
            <Link href={`${pre}/services/${p.slug}`} style={{ display: 'block', background: 'var(--white)', borderRadius: '12px', padding: '1rem 1.25rem', border: '1px solid var(--border)', fontWeight: 700, color: 'var(--navy)' }}>
              {p.h1}
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}

export const BACKLINK_HEADING: Record<IndustryLocale, string> = {
  ko: '관련 업종 인허가',
  en: 'Related Industry Licensing',
  zh: '相关行业许可',
  ja: '関連する業種別許認可',
}

const LIST_HEADING: Record<IndustryLocale, string> = {
  ko: '업종별 인허가 안내',
  en: 'Licensing by Industry',
  zh: '按行业许可指南',
  ja: '業種別許認可ガイド',
}

/** /services 목록 하단 — 신규 업종 페이지 링크 목록(기존 24종 카드·카운트와 분리). */
export function IndustryList({ pages }: { pages: IndustryPage[] }) {
  if (pages.length === 0) return null
  const lang = pages[0].lang
  return (
    <section className="section" style={{ background: 'var(--white)' }}>
      <div className="container">
        <div style={{ marginBottom: '2rem' }}>
          <span className="badge badge-navy text-label">{UI[lang].badge}</span>
          <h2 className="text-h2" style={{ marginTop: '0.75rem', color: 'var(--charcoal)' }}>{LIST_HEADING[lang]}</h2>
          <span className="accent-line" style={{ marginTop: '0.75rem' }} />
        </div>
        <ul style={{ listStyle: 'none', display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(min(100%, 260px), 1fr))', gap: '0.75rem' }}>
          {pages.map((p) => (
            <li key={p.slug}>
              <Link href={`${prefix(lang)}/services/${p.slug}`} style={{ display: 'block', height: '100%', background: 'var(--cream)', borderRadius: '12px', padding: '1rem 1.25rem', border: '1px solid var(--border)', fontWeight: 700, color: 'var(--navy)' }}>
                {p.h1}
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  )
}

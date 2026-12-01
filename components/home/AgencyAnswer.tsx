import Link from 'next/link'
import type { AgencyAnswer as Answer } from '@/lib/agency-answers'
import styles from './AgencyAnswer.module.css'

// INHE-JA-AI-1202 — '설립 대행' 직답 블록(우리가 하는 일·절차·연락·FAQ). 원고 content/agency-answers, 로더 lib/agency-answers.ts.
// variant 'section' = 홈(자체 section·FAQPage 는 홈 쪽에서), 'inline' = 서비스 쪽 본문 칸(FAQPage 는 쪽의 기존 것에 합침).
export default function AgencyAnswer({ a, variant = 'section' }: { a: Answer; variant?: 'section' | 'inline' }) {
  const body = (
    <div className={styles.box} id={a.id}>
      <span className="badge badge-burgundy text-label">{a.badge}</span>
      <h2 className="text-h2" style={{ marginTop: '0.75rem', color: 'var(--charcoal)' }}>{a.heading}</h2>
      {a.lead.map((p) => <p key={p} className={styles.lead}>{p}</p>)}
      <div className={styles.cols}>
        <div>
          <h3 className={styles.h3}>{a.whatHeading}</h3>
          <ul className={styles.list}>{a.what.map((w) => <li key={w}>{w}</li>)}</ul>
        </div>
        <div>
          <h3 className={styles.h3}>{a.stepsHeading}</h3>
          <ol className={styles.steps}>
            {a.steps.map((s) => <li key={s.title}><span><strong>{s.title}</strong>{s.desc}</span></li>)}
          </ol>
        </div>
      </div>
      <div className={styles.contact}>
        <h3 className={styles.h3}>{a.contactHeading}</h3>
        <dl>
          <dt>事務所</dt><dd>{a.contact.name}</dd>
          <dt>住所</dt><dd>{a.contact.address}</dd>
          <dt>電話</dt><dd><a className={styles.textLink} href={`tel:${a.contact.phone.replace(/[^+\d]/g, '')}`}>{a.contact.phone}</a></dd>
          <dt>受付時間</dt><dd>{a.contact.hours}</dd>
          <dt>対応言語</dt><dd>{a.contact.langs}</dd>
        </dl>
        <div className={styles.links}>
          <Link prefetch={false} href={a.contact.ctaHref} className="btn btn-primary">{a.contact.cta}</Link>
          {variant === 'section' && <Link prefetch={false} href={a.contact.moreHref} className={styles.textLink}>{a.contact.more}</Link>}
        </div>
      </div>
      <div className={styles.faq}>
        <h3 className={styles.h3}>{a.faqHeading}</h3>
        {a.faq.map((f) => (
          <div key={f.q} className={styles.faqItem}>
            <p className={styles.faqQ}>Q. {f.q}</p>
            <p className={styles.faqA}>A. {f.a}</p>
          </div>
        ))}
      </div>
    </div>
  )
  if (variant === 'inline') return <section className={styles.inline} aria-label={a.heading}>{body}</section>
  return (
    <section className={styles.section} aria-label={a.heading}>
      <div className="container">{body}</div>
    </section>
  )
}

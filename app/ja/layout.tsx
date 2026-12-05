import type { Metadata } from 'next'
import '../globals.css'
import NavbarLang from '@/components/layout/NavbarLang'
import FooterLang from '@/components/layout/FooterLang'
import ScrollAnimationInit from '@/components/ui/ScrollAnimationInit'
import Webfonts from '@/components/ui/Webfonts'
import { organizationJsonLd } from '@/lib/org-jsonld'
import { RSS_META } from '@/lib/rss-meta'
import { GA_ID } from '@/lib/analytics'

export const metadata: Metadata = {
  metadataBase: new URL('https://inhega.co.kr'),
  title: 'YouSun Administrative Agency | 韓国許認可の専門家',
  description: '外国人・外国企業向けの韓国政府許認可手続き専門事務所。国際貨物運送、外貨両替、食品製造、化粧品許可、位置情報サービス届出などをワンストップで代行。',
  keywords: '韓国許認可, 韓国行政士, 韓国ビザ, 外国人韓国法人, 韓国ビジネス許可',
  robots: { index: true, follow: true },
  alternates: {
    canonical: 'https://inhega.co.kr/ja',
    languages: {
      'ko': 'https://inhega.co.kr',
      'en': 'https://inhega.co.kr/en',
      'zh-Hans': 'https://inhega.co.kr/zh',
      'ja': 'https://inhega.co.kr/ja',
      'x-default': 'https://inhega.co.kr',
    },
  },
  twitter: {
    card: 'summary_large_image',
    title: 'YouSun Administrative Agency | 韓国許認可の専門家',
    description: '外国人・外国企業向けの韓国政府許認可を有資格行政士が全件代行。',
    images: ['/images/hero-seoul.png'],
  },
  openGraph: {
    title: 'YouSun Administrative Agency | 韓国許認可の専門家',
    description: '外国人・外国企業向けの韓国政府許認可を有資格行政士が全件代行。',
    url: 'https://inhega.co.kr/ja',
    siteName: 'YouSun Administrative Agency',
    locale: 'ja_JP',
    type: 'website',
    images: [{ url: '/images/hero-seoul.png', width: 1200, height: 630, alt: 'YouSun Administrative Agency' }],
  },
}

// 조직 노드는 lib/org-jsonld.ts 단일 원천(ko/en/zh/ja 공통, 같은 @id).
const jsonLd = organizationJsonLd('ja')

export default function JaLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ja">
      {/* hreflang is emitted from Metadata.alternates.languages (per-page); do not hardcode here — it double-outputs. */}
      <head>
        {/* GA4-TAG-M4(보스 9884·9886): 표준 gtag 를 <head> 에(라이브 HTML 에 G-ID). 자동 page_view 는 끄고 instrumentation-client.ts 가 정제 주소로 단독 발송(INH-REC-1B, 중복 0). 지우지 말 것. */}
        <script async src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`} />
        <script dangerouslySetInnerHTML={{ __html: `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${GA_ID}',{send_page_view:false});` }} />
        <Webfonts />
        <link rel="alternate" type="application/rss+xml" title={RSS_META.ja.title} href={`https://inhega.co.kr${RSS_META.ja.path}`} />
        {/* 0951 모바일 LCP: <head> 끝 인라인 스크립트는 스타일시트가 올 때까지 파서를 세운다.
            파서가 <body> 에 닿기 전엔 Chrome 이 Low 우선순위(Next JS 청크)를 미루므로
            CSS·임계 폰트·히어로가 대역을 먼저 쓰고 JS 는 첫 페인트 뒤에 실행된다. 빈 스크립트는
            파서를 세우지 않으니 내용을 지우지 말 것. */}
        <script dangerouslySetInnerHTML={{ __html: 'void 0' }} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
      </head>
      <body>
        <NavbarLang locale="ja" />
        <main>{children}</main>
        <FooterLang locale="ja" />
        <ScrollAnimationInit />
      </body>
    </html>
  )
}

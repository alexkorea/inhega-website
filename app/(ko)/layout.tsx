import type { Metadata } from 'next'
import Script from 'next/script'
import '../globals.css'
import Navbar from '@/components/layout/Navbar'
import Footer from '@/components/layout/Footer'
import ScrollAnimationInit from '@/components/ui/ScrollAnimationInit'
import Webfonts from '@/components/ui/Webfonts'
import { organizationJsonLd } from '@/lib/org-jsonld'
import { RSS_META } from '@/lib/rss-meta'
import { GA_ID } from '@/lib/analytics'

export const metadata: Metadata = {
  metadataBase: new URL('https://inhega.co.kr'),
  title: '인허가 행정사 | 위치기반서비스사업·국제물류주선업·건축물용도변경 — 유선행정사사무소',
  description: '위치기반서비스사업, 국제물류주선업, 건축물용도변경, 기업부설연구소, 의약품허가, 의약외품허가, 전자담배수입등록, 비영리사단법인, 지정스포츠클럽, 호스텔업 등 모든 인허가·등록·신고를 행정사가 전담합니다.',
  keywords: '위치기반서비스사업, 국제물류주선업, 건축물용도변경, 기업부설연구소, 의약품허가, 의약외품허가, 전자담배수입등록, 비영리사단법인, 지정스포츠클럽, 호스텔업, 인허가 행정사, 인허가 신청',
  robots: { index: true, follow: true },
  alternates: {
    canonical: 'https://inhega.co.kr',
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
    title: '인허가 행정사 | 위치기반서비스사업·국제물류주선업·건축물용도변경 — 유선행정사사무소',
    description: '위치기반서비스사업, 국제물류주선업, 건축물용도변경, 기업부설연구소, 의약품허가, 호스텔업 등 인허가 전문. 초기 상담 가능.',
    images: ['/images/hero-seoul.png'],
  },
  openGraph: {
    title: '인허가 행정사 | 위치기반서비스사업·국제물류주선업·건축물용도변경 — 유선행정사사무소',
    description: '위치기반서비스사업, 국제물류주선업, 건축물용도변경, 기업부설연구소, 의약품허가, 호스텔업 등 인허가 전문. 초기 상담 가능.',
    url: 'https://inhega.co.kr',
    siteName: '유선행정사사무소',
    locale: 'ko_KR',
    type: 'website',
    images: [{ url: '/images/hero-seoul.png', width: 1200, height: 630, alt: '인허가 행정사 유선행정사사무소' }],
  },
}

// FAQPage 는 여기 두지 않는다 — 레이아웃에 두면 모든 ko 페이지에 화면에 없는 5문항이 실려
// 페이지별 FAQ 와 불일치했다(2026-10-03, 맥3 I5 발견). FAQPage 는 화면 FAQ 를 그리는 페이지가 같은 배열로 낸다.
// 조직 노드는 lib/org-jsonld.ts 단일 원천(ko/en/zh/ja 공통).
const jsonLd = organizationJsonLd('ko')

export default function KoLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="ko">
      {/* hreflang is emitted from Metadata.alternates.languages (per-page); do not hardcode here — it double-outputs. */}
      <head>
        {/* GA4-TAG-M4(보스 9884·9886): 표준 gtag 를 <head> 에(라이브 HTML 에 G-ID). 자동 page_view 는 끄고 instrumentation-client.ts 가 정제 주소로 단독 발송(INH-REC-1B, 중복 0). 지우지 말 것. */}
        <script async src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`} />
        <script dangerouslySetInnerHTML={{ __html: `window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments);}gtag('js',new Date());gtag('config','${GA_ID}',{send_page_view:false});` }} />
        <Webfonts />
        <link rel="alternate" type="application/rss+xml" title={RSS_META.ko.title} href={`https://inhega.co.kr${RSS_META.ko.path}`} />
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
        <Script src="https://form-gateway.pages.dev/form-widget.js" strategy="lazyOnload" />
        <Navbar />
        <main>{children}</main>
        <Footer />
        <ScrollAnimationInit />
      </body>
    </html>
  )
}

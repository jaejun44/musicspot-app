import type { Metadata, Viewport } from 'next';
import Script from 'next/script';
import PWAInstallBanner from '@/components/PWAInstallBanner';
import BottomTabBar from '@/components/BottomTabBar';
import AmplitudeProvider from '@/components/AmplitudeProvider';
import { LocaleProvider } from '@/lib/i18n';
import { LOCALE_COOKIE } from '@/lib/i18n/locale';
import './globals.css';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://www.musicspotfest.com';

// viewportFit: 'cover' — 이게 있어야 env(safe-area-inset-bottom)이 값을 가져 하단 탭바가 아이폰 홈 바를 피한다
export const viewport: Viewport = {
  width: 'device-width',
  initialScale: 1,
  viewportFit: 'cover',
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE_URL),
  title: 'Music Spot — 8마디로 밴드를 만든다',
  description:
    '음악인을 위한 연습실 검색 플랫폼. 위치 기반으로 가까운 연습실을 찾고, 바로 문의하세요.',
  openGraph: {
    title: 'Music Spot — 8마디로 밴드를 만든다',
    description: '음악인을 위한 연습실 검색 플랫폼',
    url: SITE_URL,
    siteName: 'Music Spot',
    type: 'website',
    locale: 'ko_KR',
  },
  twitter: {
    card: 'summary_large_image',
    title: 'Music Spot — 8마디로 밴드를 만든다',
    description: '음악인을 위한 연습실 검색 플랫폼',
  },
  alternates: {
    canonical: SITE_URL,
    // 현재 한국어 단일 언어. ko-KR + x-default 만 명시(일본어 페이지 생기면 'ja-JP' 한 줄 추가).
    languages: {
      'ko-KR': SITE_URL,
      'x-default': SITE_URL,
    },
  },
  verification: {
    google: 'vNBz8abwMAI7rha-at3lGL10sJDZxFVS6-dIbg2vgME',
    // 네이버 서치어드바이저 소유확인 (https://www.musicspotfest.com, 2026-10-26)
    other: { 'naver-site-verification': '470659daf9354f685766921a55b1fc9c613f14e8' },
  },
};

const GA_ID = process.env.NEXT_PUBLIC_GA_ID;

// 첫 그림 전에 실행. 클래스 제거는 LocaleProvider가 번역 반영 직후 한다(여기 1초 타이머는 안전장치)
const JA_BOOT_SCRIPT = `(function(){try{var m=document.cookie.match(/(?:^|;\\s*)${LOCALE_COOKIE}=(\\w+)/);if(!m||m[1]!=='ja')return;var d=document.documentElement;d.lang='ja';d.classList.add('ms-ja-pending');setTimeout(function(){d.classList.remove('ms-ja-pending')},1000);}catch(e){}})();`;

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  // 서버는 항상 한국어로 그린다 → 모든 공개 페이지를 미리 만들어 둘 수 있다(정적/ISR).
  // 일본어는 middleware가 정한 쿠키(NEXT_LOCALE)를 클라이언트가 읽어 바꾼다(LocaleProvider).
  // headers()/cookies()를 여기서 읽으면 사이트 전체가 요청마다 서버 렌더링으로 돌아간다(2026-12 Vercel 한도 초과 원인).
  return (
    // 일본어면 아래 head 스크립트가 lang·클래스를 바꾸므로 hydration 경고를 끈다
    <html lang="ko" suppressHydrationWarning>
      <head>
        {/* 일본어 쿠키일 때만: lang="ja" + 번역 끝날 때까지 화면 가림(최대 1초).
            스크립트가 실패·차단되면 클래스가 안 붙어 가려지지 않는다. 한국어엔 아무것도 안 함 */}
        <style
          dangerouslySetInnerHTML={{ __html: 'html.ms-ja-pending body{visibility:hidden}' }}
        />
        <script dangerouslySetInnerHTML={{ __html: JA_BOOT_SCRIPT }} />
        <link rel="preconnect" href="https://fonts.googleapis.com" />
        <link rel="preconnect" href="https://fonts.gstatic.com" crossOrigin="anonymous" />
        <meta name="mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-capable" content="yes" />
        <meta name="apple-mobile-web-app-status-bar-style" content="default" />
        <meta name="apple-mobile-web-app-title" content="Music Spot" />
        <meta name="theme-color" content="#FF3D77" />
      </head>
      <body className="min-h-screen bg-comic-cream text-comic-black font-pretendard">
        <AmplitudeProvider />
        <LocaleProvider>
          {children}
          <BottomTabBar />
          <PWAInstallBanner />
        </LocaleProvider>

        <Script
          src="https://t1.kakaocdn.net/kakao_js_sdk/2.7.4/kakao.min.js"
          strategy="afterInteractive"
        />
        <Script id="kakao-init" strategy="afterInteractive">
          {`
            (function checkKakao() {
              if (window.Kakao && !window.Kakao.isInitialized()) {
                window.Kakao.init('ccad65d2509199874591b68d6cd8ca6b');
              } else if (!window.Kakao) {
                setTimeout(checkKakao, 100);
              }
            })();
          `}
        </Script>

        {GA_ID && (
          <>
            <Script
              src={`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`}
              strategy="afterInteractive"
            />
            <Script id="ga-init" strategy="afterInteractive">
              {`
                window.dataLayer = window.dataLayer || [];
                function gtag(){dataLayer.push(arguments);}
                gtag('js', new Date());
                gtag('config', '${GA_ID}');
              `}
            </Script>
          </>
        )}
      </body>
    </html>
  );
}

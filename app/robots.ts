import { MetadataRoute } from 'next';

const SITE_URL = process.env.NEXT_PUBLIC_SITE_URL ?? 'https://www.musicspotfest.com';

export default function robots(): MetadataRoute.Robots {
  return {
    rules: [
      {
        userAgent: '*',
        allow: '/',
        // 로그인 후·개인 화면은 색인할 필요가 없다(봇 크롤링 = 서버 사용량).
        // /vote·/split은 noindex지만 막지 않는다 — 카톡·X 링크 미리보기 봇이 OG를 읽어야 한다.
        disallow: [
          '/admin',
          '/api/',
          '/login',
          '/auth/',
          '/my-band',
          '/my-bookings',
          '/feedback',
          '/room/new',
        ],
      },
    ],
    sitemap: `${SITE_URL}/sitemap.xml`,
  };
}

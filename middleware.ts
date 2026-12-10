import { NextRequest, NextResponse } from 'next/server';
import {
  DEFAULT_LOCALE,
  LOCALE_COOKIE,
  isJaBlockedPath,
  isLocale,
  type Locale,
} from '@/lib/i18n/locale';

/**
 * 로케일 판별 우선순위:
 * 1. 쿠키 (유저가 토글로 직접 선택한 값 포함)
 * 2. IP 국가 (Vercel geo 헤더 x-vercel-ip-country === 'JP')
 * 3. 브라우저 언어 (Accept-Language 1순위가 ja)
 */
function resolveLocale(req: NextRequest): Locale {
  const cookieValue = req.cookies.get(LOCALE_COOKIE)?.value;
  if (isLocale(cookieValue)) return cookieValue;

  const country = req.headers.get('x-vercel-ip-country');
  if (country === 'JP') return 'ja';

  const acceptLanguage = req.headers.get('accept-language') ?? '';
  const primary = acceptLanguage.split(',')[0]?.trim().toLowerCase() ?? '';
  if (primary.startsWith('ja')) return 'ja';

  return DEFAULT_LOCALE;
}

export function middleware(req: NextRequest) {
  const locale = resolveLocale(req);
  const { pathname } = req.nextUrl;

  // 일본어 모드: 연습실 관련 경로 접근 차단 → 홈으로
  if (locale === 'ja' && isJaBlockedPath(pathname)) {
    const res = NextResponse.redirect(new URL('/', req.url));
    persistLocale(res, req, locale);
    return res;
  }

  // 로케일은 쿠키로만 전달한다(클라이언트 LocaleProvider가 읽음). 요청 헤더를 레이아웃에서 읽으면
  // 페이지를 미리 만들어 둘 수 없어 요청마다 서버 렌더링이 된다(2026-12 Vercel 한도 초과).
  const res = NextResponse.next();
  persistLocale(res, req, locale);
  persistCountry(res, req);
  return res;
}

/** IP 국가(Vercel geo)를 쿠키로 저장 → 게시물 작성 시 클라이언트가 읽어 country 기록. */
function persistCountry(res: NextResponse, req: NextRequest) {
  const country = req.headers.get('x-vercel-ip-country');
  if (country && /^[A-Z]{2}$/.test(country) && req.cookies.get('ms_country')?.value !== country) {
    res.cookies.set('ms_country', country, {
      path: '/',
      maxAge: 60 * 60 * 24 * 365,
      sameSite: 'lax',
    });
  }
}

function persistLocale(res: NextResponse, req: NextRequest, locale: Locale) {
  if (req.cookies.get(LOCALE_COOKIE)?.value !== locale) {
    res.cookies.set(LOCALE_COOKIE, locale, {
      path: '/',
      maxAge: 60 * 60 * 24 * 365,
      sameSite: 'lax',
    });
  }
}

export const config = {
  // 정적 리소스·API·Next 내부 경로 제외
  matcher: ['/((?!api|_next/static|_next/image|favicon.ico|.*\\.\\w+$).*)'],
};

/* 공통 HTML 및 메뉴 초기화 */
(() => {
    const root = new URL('../', document.currentScript.src);
    async function includeHTML(id, file) {
        const target = document.getElementById(id);
        if (!target) return;
        const response = await fetch(new URL('sub/' + file, root));
        if (!response.ok) throw new Error(file + ' 로드 실패: ' + response.status);
        const template = document.createElement('template');
        template.innerHTML = await response.text();
        /* 헤더 로고: 메인(index)은 기본 로고, 서브 페이지만 흰색 로고 */
        if (id === 'include_header') {
            const logo = template.content.querySelector('.logo img');
            const isSubPage = location.pathname.split('/').includes('sub');
            if (logo && isSubPage) {
                logo.setAttribute('src', '/img/logo_nurimsoft_w.svg');
            }
        }

        template.content.querySelectorAll('[src], [href]').forEach(el => {
            for (const attr of ['src', 'href']) {
                const value = el.getAttribute(attr);
                if (value && value.startsWith('/') && !value.startsWith('//')) {
                    el.setAttribute(attr, new URL(value.slice(1), root).href);
                }
            }
        });
        if (id === 'include_seo') {
            const titles = {
                'company.html': '회사소개 | (주)누림소프트',
                'work.html': '사업소개 | (주)누림소프트',
                'solution.html': '솔루션 | (주)누림소프트',
                'portfolio.html': '사업실적 | (주)누림소프트',
                'career.html': '인재채용 | (주)누림소프트',
            };
            const page = location.pathname.split('/').pop();
            const title = titles[page] || '(주)누림소프트';
            const url = 'https://www.nurimsoft.co.kr/' + (titles[page] ? 'sub/' + page : '');
            template.content.querySelector('title').textContent = title;
            template.content.querySelector('link[rel="canonical"]').setAttribute('href', url);
        }
        target.replaceWith(template.content);
    }

    function initHeader() {
        /* 모바일 햄버거 메뉴 */
        const header = document.querySelector('.header');
        if (!header) return;
        const btn = header.querySelector('.menu-toggle');
        if (!btn) return;

        const menu = header.querySelector('.gnb');
        const logo = header.querySelector('.logo img');
        const closedLogo = logo?.src;
        const openLogo = new URL('img/logo_nurimsoft.svg', root).href;

        async function setOpen(open) {
            header.classList.toggle('open', open);
            btn.setAttribute('aria-expanded', open);
            btn.setAttribute('aria-label', open ? '메뉴 닫기' : '메뉴 열기');

            // 메뉴가 완전히 닫힌 뒤 복원하고, 도중에 다시 열면 현재 상태를 유지합니다.
            if (!open && menu) {
                await Promise.allSettled(menu.getAnimations().map(animation => animation.finished));
                if (header.classList.contains('open')) return;
            }

            header.classList.toggle('menu-bg', open);
            if (logo && closedLogo !== openLogo) {
                logo.src = open ? openLogo : closedLogo;
            }
        }

        btn.addEventListener('click', () => {
            setOpen(!header.classList.contains('open'));
        });

        header.querySelectorAll('.gnb a').forEach(a => {
            a.addEventListener('click', () => setOpen(false));
        });

        window.matchMedia('(max-width: 900px)').addEventListener('change', event => {
            if (!event.matches && header.classList.contains('open')) setOpen(false);
        });
    }

    window.commonReady = Promise.allSettled([
        includeHTML('include_seo', 'seo.html'),
        includeHTML('include_header', 'header.html'),
        includeHTML('include_footer', 'footer.html')
    ]).then(results => {
        results.forEach(result => {
            if (result.status === 'rejected') console.error(result.reason);
        });
        initHeader();
    });
})();

/* 서브 배너 마우스 패럴랙스 효과 */
document.addEventListener('DOMContentLoaded', function () {
    const banners = document.querySelectorAll('.sub_banner');

    const mediaQuery = window.matchMedia(
        '(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)'
    );

    banners.forEach(function (banner) {
        const imageClip = banner.querySelector('.banner_image_clip');

        if (!imageClip) return;

        banner.addEventListener('mousemove', function (e) {
            if (!mediaQuery.matches) return;

            const rect = banner.getBoundingClientRect();

            const moveX = (e.clientX - rect.left) / rect.width - 0.5;
            const moveY = (e.clientY - rect.top) / rect.height - 0.5;

            const x = moveX * -50;
            const y = moveY * -50;

            imageClip.style.setProperty('--banner-x', `${x}px`);
            imageClip.style.setProperty('--banner-y', `${y}px`);
        });

        banner.addEventListener('mouseleave', function () {
            imageClip.style.setProperty('--banner-x', '0px');
            imageClip.style.setProperty('--banner-y', '0px');
        });
    });
});

/* ===== 맨 위로 가기 버튼 ===== */

document.addEventListener('DOMContentLoaded', function () {
    const topBtn = document.getElementById('topBtn');

    if (!topBtn) return;

    function updateTopButton() {
        if (window.scrollY > 300) {
            topBtn.classList.add('is_visible');
        } else {
            topBtn.classList.remove('is_visible');
        }
    }

    window.addEventListener('scroll', updateTopButton, {
        passive: true
    });

    topBtn.addEventListener('click', function () {
        const reducedMotion = window.matchMedia(
            '(prefers-reduced-motion: reduce)'
        ).matches;

        if (window.lenis && typeof window.lenis.scrollTo === 'function') {
            window.lenis.scrollTo(0, {
                duration: 1.2,
                immediate: reducedMotion,
                force: true
            });
        } else {
            window.scrollTo({
                top: 0,
                behavior: reducedMotion ? 'instant' : 'smooth'
            });
        }
    });

    updateTopButton();
});

/* 회사소개 탭 선택 및 콘텐츠 전환 */
const tabs = [...document.querySelectorAll('.sub_nav [role=tab]')];
const nav = document.querySelector('.sub_nav');
function activate(tab) {
    if (tab.getAttribute('aria-selected') === 'true') return;

    const sticky = document.querySelector('.sub_wrap > nav');
    const offset = parseFloat(getComputedStyle(sticky).top) || 0;

    // 탭이 상단에 고정되어 있는지 확인
    const wasSticky =
        window.scrollY > 0 &&
        sticky.getBoundingClientRect().top <= offset + 2;

    // 탭 선택 애니메이션
    nav.style.setProperty('--tab-index', tabs.indexOf(tab));

    // 탭 콘텐츠 변경
    tabs.forEach(t => {
        const on = t === tab;

        t.setAttribute('aria-selected', on);
        t.tabIndex = on ? 0 : -1;

        document.getElementById(
            t.getAttribute('aria-controls')
        ).hidden = !on;
    });

    const panel = document.getElementById(
        tab.getAttribute('aria-controls')
    );

    // 콘텐츠 등장 애니메이션
    panel.classList.remove('tab_enter');
    void panel.offsetWidth;
    panel.classList.add('tab_enter');

    // 연혁 탭 애니메이션
    if (tab.id === 'tab-history') {
        updatePeriod();
    }

    // 탭이 상단에 고정된 상태에서 변경한 경우
    if (wasSticky) {

        requestAnimationFrame(() => {
            if (window.lenis) {

                // 변경된 콘텐츠 높이 재계산
                window.lenis.resize();

                // 페이지 최상단으로 부드럽게 이동
                window.lenis.scrollTo(0, {
                    duration: 1.2,
                    easing: (t) => 1 - Math.pow(1 - t, 3),
                    force: true
                });
            } else {
                window.scrollTo({
                    top: 0,
                    left: 0,
                    behavior: window.matchMedia(
                        '(prefers-reduced-motion: reduce)'
                    ).matches ? 'instant' : 'smooth'
                });
            }
        });
    }
}
tabs.forEach((tab, index) => {
    tab.addEventListener('click', event => {
        event.preventDefault();
        activate(tab);
    });

    tab.addEventListener('keydown', event => {
        let next;
        if (event.key === 'ArrowRight') next = (index + 1) % tabs.length;
        else if (event.key === 'ArrowLeft') next = (index + tabs.length - 1) % tabs.length;
        else if (event.key === 'Home') next = 0;
        else if (event.key === 'End') next = tabs.length - 1;
        else return;

        event.preventDefault();
        activate(tabs[next]);
        tabs[next].focus({ preventScroll: true });
    });
});
/* 연혁 기간 선택 */
const periods = [...document.querySelectorAll('.periods button')];
const historyContent = document.querySelector('.history_content');
const originalHistory = historyContent.innerHTML;
const periodList = document.querySelector('.periods');
function updatePeriod() {
    const active = periods.find(button => button.getAttribute('aria-pressed') === 'true');
    if (!active || !active.offsetWidth) return;

    periodList.style.setProperty('--period-x', active.offsetLeft + 'px');
    periodList.style.setProperty('--period-y', active.offsetTop + 'px');
    periodList.style.setProperty('--period-w', active.offsetWidth + 'px');
    periodList.style.setProperty('--period-h', active.offsetHeight + 'px');
}
const historyByPeriod = [originalHistory,
    `
            <div class="year_row"><strong>2021</strong>
                <div>
                    <p><b>11월</b> 아제르바이잔 통계청 표창장 수상</p>
                    <p><b>09월</b> 기획재정부 장관 표창장 수상</p>
                </div>
            </div>
            <div class="year_row"><strong>2020</strong>
                <div>
                    <p><b>12월</b> 가족친화인증서 취득</p>
                    <p><b>06월</b> 경영혁신 중소기업(Main-Biz)확인서 취득</p>
                    <p><b>05월</b> 본사 이전 (둔산동, 금성빌딩)</p>
                </div>
            </div>
            <div class="year_row"><strong>2019</strong>
                <div>
                    <p><b>12월</b> 라오스 통계청 표창장 수상</p>
                </div>
            </div>
            <div class="year_row"><strong>2017</strong>
                <div>
                    <p><b>06월</b> ISO 9001:2015 인증서 취득</p>
                </div>
            </div>
    `,
    `
            <div class="year_row"><strong>2016</strong>
                <div>
                    <p><b>09월</b> 대한민국 대통령 표창장 수상</p>
                </div>
            </div>
            <div class="year_row"><strong>2015</strong>
                <div>
                    <p><b>01월</b> 몽골 통계청장 표창장 수상</p>
                </div>
            </div>
            <div class="year_row"><strong>2014</strong>
                <div>
                    <p><b>11월</b> 기업부설연구소 인증서 취득</p>
                    <p><b>10월</b> 우송대학교 총장 감사장 수상</p>
                    <p><b>06월</b> ISO 9001:2008 인증서 취득</p>
                    <p><b>04월</b> 소기업 확인서 취득</p>
                </div>
            </div>
            <div class="year_row"><strong>2013</strong>
                <div>
                    <p><b>12월</b> 벤처기업확인서 취득</p>
                    <p><b>12월</b> 기술혁신형 중소기업 (INNO-BIZ) 확인서 취득</p>
                </div>
            </div>
            <div class="year_row"><strong>2012</strong>
                <div>
                    <p><b>01월</b> 충남대학교 총장 표창장 및 감사패 수상</p>
                </div>
            </div>
    `,
    `
            <div class="year_row"><strong>2010</strong>
                <div>
                    <p><b>11월</b> 우수 중소기업 선정 중소기업청장 표창장 수상</p>
                    <p><b>02월</b> 우송대학교와 산학협력 합의서 체결</p>
                </div>
            </div>
            <div class="year_row"><strong>2009</strong>
                <div>
                    <p><b>09월</b> 대전 IT진흥협회 가입</p>
                </div>
            </div>
            <div class="year_row"><strong>2008</strong>
                <div>
                    <p><b>11월</b> 한국전산업협동조합 가입</p>
                    <p><b>01월</b> 중소기업중앙회 직접생산증명서 취득</p>
                </div>
            </div>
            <div class="year_row"><strong>2007</strong>
                <div>
                    <p><b>04월</b> 한국소프트웨어산업협회 SI사업자 신고</p>
                    <p><b>02월</b> (주)누림소프트 설립</p>
                </div>
            </div>
    `
];
periods.forEach((button, index) => {
    button.addEventListener('click', () => {
        if (button.getAttribute('aria-pressed') === 'true') return;
        periods.forEach(item => item.setAttribute('aria-pressed', item === button));
        updatePeriod();
        historyContent.innerHTML = historyByPeriod[index];
    });
});
window.addEventListener('resize', updatePeriod);
if ('ResizeObserver' in window) {
    const observer = new ResizeObserver(updatePeriod);
    observer.observe(periodList);
    periods.forEach(button => observer.observe(button));
}
/* 대외인지도 상장 팝업 */
const dialog = document.getElementById('award_dialog');
document.querySelectorAll('.award').forEach(button => {
    button.addEventListener('click', () => {
        const img = button.querySelector('img');
        dialog.querySelector('img').src = img.src;
        dialog.querySelector('img').alt = img.alt;
        dialog.querySelector('p').textContent = img.alt;
        dialog.showModal();
    });
});

/* 닫기 효과가 끝날 때까지 팝업을 유지하고 중복 입력을 방지 */
async function closeAwardDialog() {
    if (!dialog.open || dialog.classList.contains('is_closing')) return;

    dialog.classList.add('is_closing');
    const exit = dialog.getAnimations?.().find(effect => effect.animationName === 'awardExit');
    if (exit) await exit.finished.catch(() => {});
    dialog.close();
    dialog.classList.remove('is_closing');
}

dialog.querySelector('button').addEventListener('click', closeAwardDialog);
dialog.addEventListener('click', event => {
    if (event.target === dialog) closeAwardDialog();
});

// 브라우저가 Esc로 팝업을 즉시 닫기 전에 닫기 효과 실행
dialog.addEventListener('keydown', event => {
    if (event.key !== 'Escape' || event.isComposing) return;
    event.preventDefault();
    closeAwardDialog();
});
dialog.addEventListener('cancel', event => {
    event.preventDefault();
    closeAwardDialog();
});

/* 반응형 탭 높이를 측정하여 제목이 탭과 겹치지 않도록 처리 */
const companyWrap = document.querySelector('.sub_wrap');
const companyStickyNav = companyWrap.querySelector('nav');
function updateCompanyNavHeight() {
    companyWrap.style.setProperty('--company-nav-height', companyStickyNav.offsetHeight + 'px');
}
updateCompanyNavHeight();
window.addEventListener('resize', updateCompanyNavHeight);
if ('ResizeObserver' in window) {
    const companyNavObserver = new ResizeObserver(updateCompanyNavHeight);
    companyNavObserver.observe(companyStickyNav);
}

/* 탭 상단 고정 상태 감지 */
document.addEventListener('DOMContentLoaded', function () {
    const stickyNav = document.querySelector('.sub_wrap > nav');

    if (!stickyNav) return;

    function updateStickyShadow() {
        const stickyTop =
            parseFloat(getComputedStyle(stickyNav).top) || 0;

        const isSticky =
            window.scrollY > 0 &&
            stickyNav.getBoundingClientRect().top <= stickyTop + 1;

        stickyNav.classList.toggle('is_sticky', isSticky);
    }

    window.addEventListener('scroll', updateStickyShadow, {
        passive: true
    });

    window.addEventListener('resize', updateStickyShadow);

    updateStickyShadow();
});

/* 헤더 메뉴 및 URL 해시로 회사소개 탭 전환 */
(() => {

    function selectHash(hash) {
        const tab = tabs.find(t => t.getAttribute('href') === hash);
        if (tab) tab.click();
    }
    function syncHash() {
        selectHash(window.location.hash || '#about');
    }
    document.addEventListener('click', event => {
        const link = event.target.closest('.header .gnb a');
        if (!link || event.defaultPrevented || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey || event.button !== 0) return;
        const url = new URL(link.href, window.location.href);
        if (url.origin !== location.origin || url.pathname !== location.pathname || url.search !== location.search) return;
        const hash = url.hash || '#about';
        if (!tabs.some(t => t.getAttribute('href') === hash)) return;
        event.preventDefault();
        if (location.hash !== hash) history.pushState(null, '', hash);
        selectHash(hash);
    });
    window.addEventListener('hashchange', syncHash);
    window.addEventListener('popstate', syncHash);
    syncHash();
})();

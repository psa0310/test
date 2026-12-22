/* 공통 페이드업: 최초 화면 진입 시 한 번 실행하고, 솔루션 패널은 선택할 때마다 다시 재생 */
document.addEventListener('DOMContentLoaded', () => {
    const motion = window.matchMedia('(prefers-reduced-motion: reduce)');
    const waiting = new Map();
    const registered = new WeakSet();
    const companyRows = new Set();

    function reveal(element) {
        const play = waiting.get(element);
        if (!play) return;

        waiting.delete(element);
        companyRows.delete(element);
        observer?.unobserve(element);
        play();
    }

    const observer = 'IntersectionObserver' in window
        ? new IntersectionObserver(entries => {
            entries.forEach(({ target, isIntersecting }) => {
                if (!isIntersecting || !target.getClientRects().length || !waiting.has(target)) return;

                // 회사소개에서 같은 행에 있는 콘텐츠는 함께 표시
                if (companyRows.has(target)) {
                    const top = target.getBoundingClientRect().top;
                    [...companyRows].forEach(element => {
                        if (element.getClientRects().length &&
                            Math.abs(element.getBoundingClientRect().top - top) <= 2) {
                            reveal(element);
                        }
                    });
                } else {
                    reveal(target);
                }
            });
        }, {
            threshold: 0,
            rootMargin: '0px 0px -40px 0px'
        })
        : null;

    function watch(element, play, immediate = false, sameRow = false) {
        if (registered.has(element)) return;
        registered.add(element);

        if (immediate || motion.matches || !observer) {
            play();
            return;
        }

        waiting.set(element, play);
        if (sameRow) companyRows.add(element);
        observer.observe(element);
    }

    // 화면에서 벗어나도 다시 대기 상태로 되돌리지 않음
    function prepare(element, sameRow = false) {
        if (registered.has(element)) return;
        if (sameRow) element.classList.add('fade_company');

        function finish(event) {
            if (event && (event.target !== element || event.animationName !== 'revealFadeUp')) return;
            element.classList.remove('fade_animating');
            element.removeEventListener('animationend', finish);
            element.removeEventListener('animationcancel', finish);
        }

        const show = () => {
            element.classList.remove('fade_pending');
            element.removeEventListener('focusin', onFocus);
            if (motion.matches || !observer || element.contains(document.activeElement)) return;

            element.classList.add('fade_animating');
            element.addEventListener('animationend', finish);
            element.addEventListener('animationcancel', finish);
        };

        function onFocus() {
            reveal(element);
        }

        function start() {
            if (!motion.matches && observer) element.classList.add('fade_pending');
            element.addEventListener('focusin', onFocus);
            watch(element, show, Boolean(element.closest('.banner')), sameRow);
        }

        // 선택한 솔루션 패널과 그 안의 요소만 다시 화면 진입을 감지
        element.closest('.solution_panel')?.addEventListener('solutionselect', () => {
            if (waiting.has(element)) return;
            finish();
            registered.delete(element);
            start();
        });
        start();
    }

    // 애니메이션 감소 설정을 켜면 아직 등장하지 않은 콘텐츠도 즉시 표시
    motion.addEventListener?.('change', () => {
        if (motion.matches) [...waiting.keys()].forEach(reveal);
    });

    /* 메인: 배너 및 섹션 제목의 글자별 페이드업 */
    const titles = document.querySelectorAll('.banner_title, .content_title, .content_title2');
    const startDelay = 0.2;
    const stagger = 0.06;

    titles.forEach(function (title) {
        let charIndex = 0;

        const textNodes = [];

        /* 타이틀 내부의 텍스트 노드 가져오기 */
        const walker = document.createTreeWalker(
            title,
            NodeFilter.SHOW_TEXT
        );

        while (walker.nextNode()) {
            if (walker.currentNode.textContent.trim()) {
                textNodes.push(walker.currentNode);
            }
        }

        textNodes.forEach(function (node) {
            const text = node.textContent;

            const fragment = document.createDocumentFragment();

            const words = text.split(/(\s+)/);

            const totalChars = Array.from(
                text.replace(/\s/g, '')
            ).length;

            let colorIndex = 0;

            words.forEach(function (word) {
                if (!word) return;

                /* 기존 공백 유지 */
                if (/^\s+$/.test(word)) {
                    fragment.appendChild(
                        document.createTextNode(word)
                    );

                    return;
                }

                /* 단어 단위 줄바꿈 유지 */
                const wordWrap = document.createElement('i');

                wordWrap.className = 'title_word';

                Array.from(word).forEach(function (letter) {

                    /* 글자별 마스크 */
                    const mask = document.createElement('i');

                    mask.className = 'title_char_mask';

                    /* 글자 */
                    const char = document.createElement('i');

                    char.className = 'title_char';
                    char.textContent = letter;

                    /* 글자별 등장 시간 */
                    char.style.setProperty(
                        '--char-delay',
                        `${startDelay + charIndex * stagger}s`
                    );

                    /* 글자별 그라데이션 컬러 */
                    char.style.setProperty(
                        '--char-color',
                        `${colorIndex / Math.max(totalChars - 1, 1) * 100}%`
                    );

                    mask.appendChild(char);

                    wordWrap.appendChild(mask);

                    charIndex++;
                    colorIndex++;
                });

                fragment.appendChild(wordWrap);
            });

            node.parentNode.replaceChild(fragment, node);
        });

        watch(title, () => title.classList.add('char-play'), title.classList.contains('banner_title'));
    });

    /* 메인 콘텐츠 및 서브 페이지 공통 요소 */
    const company = document.querySelector('#panel-about');
    const selectors = [
        '.banner_tag', '.banner_desc', '.banner button',
        '.content_tag', '.button1', '.content_tag2',
        '.content .solution', '.content .wrapper',
        '.content .work_progress', '.content3 .wrapper2',
        '.sub_wrap .section_title',
        '.sub_wrap > section > p', '.sub_wrap .work_intro',
        '.sub_wrap .solution_intro', '.sub_wrap .portfolio_intro',
        '.sub_wrap .service_card', '.sub_wrap .service_arrow',
        '.sub_wrap .service_goal', '.sub_wrap .work_diagram',
        '.sub_wrap .work_detail > p', '.sub_wrap .solution_tabs',
        '.sub_wrap .solution_panel', '.sub_wrap .solution_heading',
        '.sub_wrap .solution_desc', '.sub_wrap .system_card',
        '.sub_wrap .talent_card', '.sub_wrap .process_item',
        '.career_contact_inner'
    ];
    document.querySelectorAll(selectors.join(',')).forEach(element => {
        if (element.matches('.section_title') && company) return;
        prepare(element);
    });

    /* 회사소개: 같은 행의 개별 콘텐츠와 동적으로 생성되는 연혁 */
    if (company) {
        const wrap = company.closest('.sub_wrap');
        const selector = [
            '.sub_nav', // ★ 회사소개 탭 페이드업 추가
            '.section_title > span', '.section_title > h2',
            '.about_text:not(#panel-about .about_text)', '#panel-about p',
            '.overview_grid > div', '.ci_logo', '.ci_detail > h3',
            '.color_item', '.award', '.year_row', '.contact_grid > div',
            '.location_map', '.download_area', '.map_links'
        ].join(',');

        function observeCompany() {
            // 연혁 기간 변경으로 삭제된 요소의 감지 중단
            [...companyRows].forEach(element => {
                if (!element.isConnected) {
                    companyRows.delete(element);
                    waiting.delete(element);
                    observer?.unobserve(element);
                }
            });
            wrap.querySelectorAll(selector).forEach(element => prepare(element, true));
        }

        observeCompany();
        const history = wrap.querySelector('.history_content');
        if (history && 'MutationObserver' in window) {
            new MutationObserver(observeCompany).observe(history, { childList: true });
        }
    }
});

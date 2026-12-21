/* 솔루션 탭 선택 및 해시 이동 */
(() => {
    const tabs = Array.from(document.querySelectorAll('.solution_tabs [role="tab"]'));

    function selectTab(tab) {
        tabs.forEach(item => {
            const selected = item === tab;
            item.setAttribute('aria-selected', String(selected));
            item.tabIndex = selected ? 0 : -1;
            document.getElementById(item.getAttribute('aria-controls')).hidden = !selected;
        });

        // 같은 탭을 다시 선택해도 해당 패널의 페이드업을 재생
        const panel = document.getElementById(tab.getAttribute('aria-controls'));
        panel.dispatchEvent(new Event('solutionselect'));
    }

    tabs.forEach((tab, index) => {
        tab.addEventListener('click', () => selectTab(tab));

        tab.addEventListener('keydown', event => {
            let next;

            if (event.key === 'ArrowRight') next = (index + 1) % tabs.length;
            else if (event.key === 'ArrowLeft') next = (index - 1 + tabs.length) % tabs.length;
            else if (event.key === 'Home') next = 0;
            else if (event.key === 'End') next = tabs.length - 1;
            else return;

            event.preventDefault();
            selectTab(tabs[next]);
            tabs[next].focus();
        });
    });

    /* sub_wrap 시작 위치로 이동 */
    function scrollToSubWrap() {
        const subWrap = document.querySelector('.sub_wrap');

        if (!subWrap) return;

        const headerHeight = document.querySelector('.header')?.offsetHeight || 0;
        const targetTop = subWrap.getBoundingClientRect().top
            + window.scrollY - headerHeight;

        if (window.lenis && typeof window.lenis.scrollTo === 'function') {
            window.lenis.scrollTo(targetTop, {
                immediate: true,
                force: true
            });
        } else {
            window.scrollTo({
                top: targetTop,
                behavior: 'instant'
            });
        }
    }

    /* URL에 따른 탭 자동 선택 */
    function selectTabFromHash() {
        const hash = window.location.hash.substring(1);
        const targetTab = tabs.find(tab => tab.id === hash);

        if (targetTab) {
            selectTab(targetTab);

            requestAnimationFrame(() => {
                scrollToSubWrap();
            });
        }
    }

    /* 페이지 최초 접속 시 */
    window.addEventListener('load', selectTabFromHash);

    /* 같은 페이지에서 링크 변경 시 */
    window.addEventListener('hashchange', selectTabFromHash);
})();

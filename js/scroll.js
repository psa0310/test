document.addEventListener('DOMContentLoaded', function () {
    if (
        typeof Lenis === 'undefined' ||
        window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
        return;
    }

    const lenis = new Lenis({
        autoRaf: true,
        lerp: 0.08,
        smoothWheel: true,
        wheelMultiplier: 1,
        touchMultiplier: 1,
        syncTouch: false,
        orientation: 'vertical',
        gestureOrientation: 'vertical',
        allowNestedScroll: true
    });

    /* 다른 HTML 및 JS에서도 Lenis 객체에 접근할 수 있도록 추가 */
    window.lenis = lenis;

    /* ===== 섹션 상단에서 한 번 걸리는 효과 ===== */

    const sections = Array.from(
        document.querySelectorAll('.banner, .content, .content3')
    );

    if (!sections.length) return;

    const HOLD_TIME = 250;
    const STOP_OFFSET = 0;
    const RESET_DISTANCE = 150;

    let isHolding = false;
    let holdTimer = null;
    let activeSection = null;
    let snapId = 0;

    const passedSections = new Set();

    /* 마우스 사용 환경에서만 적용 */
    const isDesktop = window.matchMedia(
        '(hover: hover) and (pointer: fine)'
    ).matches;

    if (!isDesktop) return;

    /* 섹션별 스크롤 위치 계산 */
    function getStopY(section) {
        const sectionY =
            section.getBoundingClientRect().top + window.scrollY;

        const marginTop = section.classList.contains('content3')
            ? parseFloat(getComputedStyle(section).marginTop) || 0
            : 0;

        return Math.max(
            0,
            sectionY - marginTop - STOP_OFFSET
        );
    }

    /* 마우스 휠 입력 제어 */
    window.addEventListener('wheel', function (e) {

        /* 브라우저 확대·축소 및 가로 스크롤 제외 */
        if (
            e.ctrlKey ||
            Math.abs(e.deltaX) > Math.abs(e.deltaY)
        ) {
            return;
        }

        /* 위로 스크롤하면 잠금 해제 */
        if (e.deltaY < 0) {

            clearTimeout(holdTimer);

            snapId++;
            isHolding = false;
            activeSection = null;

            return;
        }

        if (e.deltaY === 0) return;

        /* 잠시 걸리는 동안 추가 휠 입력 차단 */
        if (isHolding) {
            e.preventDefault();
            e.stopImmediatePropagation();

            return;
        }

        const currentY = lenis.animatedScroll;

        let deltaY = e.deltaY;

        if (e.deltaMode === 1) {
            deltaY *= 16;
        } else if (e.deltaMode === 2) {
            deltaY *= window.innerHeight;
        }

        const targetY = Math.max(
            currentY,
            lenis.targetScroll
        ) + deltaY;

        for (const section of sections) {
            const stopY = getStopY(section);

            if (
                currentY < stopY &&
                targetY >= stopY &&
                !passedSections.has(section)
            ) {
                e.preventDefault();
                e.stopImmediatePropagation();

                passedSections.add(section);

                isHolding = true;
                activeSection = section;

                const currentSnapId = ++snapId;

                clearTimeout(holdTimer);

                /* 섹션 상단까지 부드럽게 이동 */
                lenis.scrollTo(stopY, {

                    lerp: 0.15,
                    lock: false,

                    /* 상단 도착 후 걸림 시간 적용 */
                    onComplete: () => {
                        if (currentSnapId !== snapId) return;

                        holdTimer = setTimeout(() => {

                            isHolding = false;
                            activeSection = null;
                        }, HOLD_TIME);
                    }
                });

                return;
            }
        }
    }, {
        passive: false,
        capture: true
    });

    /* 섹션 위로 다시 올라가면 걸림 효과 초기화 */
    lenis.on('scroll', () => {
        const currentY = lenis.animatedScroll;

        sections.forEach(section => {

            /* 현재 이동 중인 섹션은 초기화하지 않음 */
            if (section === activeSection) return;

            const stopY = getStopY(section);

            if (currentY < stopY - RESET_DISTANCE) {
                passedSections.delete(section);
            }
        });
    });
});

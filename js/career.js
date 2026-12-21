/* ===== 인재채용 순차 자동 애니메이션 ===== */

document.addEventListener('DOMContentLoaded', function () {

    function initCareerAnimation(containerSelector, itemSelector, delay) {
        const container = document.querySelector(containerSelector);

        if (!container) return;

        const items = Array.from(
            container.querySelectorAll(itemSelector)
        );

        if (!items.length) return;

        const reducedMotion = window.matchMedia(
            '(prefers-reduced-motion: reduce)'
        );

        let currentIndex = 0;
        let timer = null;
        let isInView = false;
        let isHovering = false;

        /* 활성화 항목 변경 */

        function setActive(index) {
            items.forEach(function (item, i) {
                item.classList.toggle('is_active', i === index);
            });

            currentIndex = index;
        }

        /* 자동 애니메이션 정지 */

        function stopAnimation() {
            if (timer !== null) {
                clearInterval(timer);
                timer = null;
            }
        }

        /* 자동 애니메이션 시작 */

        function startAnimation() {
            stopAnimation();

            if (
                !isInView ||
                isHovering ||
                reducedMotion.matches ||
                document.hidden
            ) return;

            setActive(currentIndex);

            timer = setInterval(function () {
                currentIndex = (currentIndex + 1) % items.length;

                setActive(currentIndex);
            }, delay);
        }

        /* 마우스 오버 시 해당 항목 활성화 */

        items.forEach(function (item, index) {
            item.addEventListener('mouseenter', function () {
                isHovering = true;

                stopAnimation();

                setActive(index);
            });

            item.addEventListener('mouseleave', function () {
                isHovering = false;

                startAnimation();
            });
        });

        /* 화면에 진입했을 때 애니메이션 실행 */

        const observer = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {

                isInView = entry.isIntersecting;

                if (isInView) {
                    startAnimation();
                } else {
                    stopAnimation();

                    items.forEach(function (item) {
                        item.classList.remove('is_active');
                    });

                    currentIndex = 0;
                }
            });
        }, {
            threshold: 0.15
        });

        observer.observe(container);

        /* 브라우저 탭 이동 시 애니메이션 정지 */

        document.addEventListener('visibilitychange', function () {
            if (document.hidden) {
                stopAnimation();
            } else {
                startAnimation();
            }
        });

        /* 애니메이션 감소 설정 변경 대응 */

        reducedMotion.addEventListener('change', function () {
            if (reducedMotion.matches) {
                stopAnimation();

                items.forEach(function (item) {
                    item.classList.remove('is_active');
                });
            } else {
                startAnimation();
            }
        });
    }

    /* 인재상 카드 : 3초 간격 */

    initCareerAnimation(
        '.talent_grid',
        '.talent_card',
        3000
    );

    /* 채용 절차 : 3초 간격 */

    initCareerAnimation(
        '.process_grid',
        '.process_item',
        3000
    );
});

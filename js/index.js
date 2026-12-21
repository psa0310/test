window.commonReady.then(() => {
    /* ===== 1. SOLUTION 박스: 마우스 오버 시 아이콘 교체 (페이드) ===== */
    (function () {
        const FADE = 200; // CSS transition 시간과 동일(ms)

        document.querySelectorAll('.solution_box').forEach(box => {
            const img = box.querySelector('img');
            img.style.transition = 'opacity .2s';
            new Image().src = box.dataset.iconHover; // 미리 로드

            function swap(src) {
                img.style.opacity = '0';
                setTimeout(() => { img.src = src; img.style.opacity = '1'; }, FADE);
            }

            box.addEventListener('mouseenter', () => swap(box.dataset.iconHover));
            box.addEventListener('mouseleave', () => swap(box.dataset.icon));
        });
    })();

    /* ===== 2. WORK 슬라이드: 버튼 클릭 / 자동 전환 + 페이지 번호·진행바 ===== */
    (function () {
        const DURATION = 5000; // 한 화면 유지 시간(ms)

        const buttons = document.querySelectorAll('.custom-btn');
        const slides = document.querySelectorAll('.image-container .slide');
        const curEl = document.getElementById('workCurrent');
        const fill = document.getElementById('workBarFill');
        const section = document.querySelector('.work').closest('.content');
        const toggle = document.getElementById('workToggle');

        let current = 0, elapsed = 0, last = performance.now();
        let inView = false, paused = false;

        // 이미지 미리 로드 (전환 시 로딩 지연 방지)
        slides.forEach(s => { new Image().src = s.src; });

        function show(i) {
            current = i;
            elapsed = 0;
            fill.style.transform = 'scaleX(0)';
            curEl.textContent = String(i + 1).padStart(2, '0');
            buttons.forEach((b, k) => b.classList.toggle('active', k === i));
            slides.forEach((s, k) => s.classList.toggle('active', k === i));
        }

        function tick(now) {
            if (inView && !paused && !document.hidden) {
                elapsed += Math.min(now - last, 100); // 탭 전환 등으로 시간이 튀는 것 방지
                if (elapsed >= DURATION) show((current + 1) % buttons.length);
                fill.style.transform = 'scaleX(' + (elapsed / DURATION) + ')';
            }
            last = now;
            requestAnimationFrame(tick);
        }

        // 버튼 클릭: 해당 화면으로 이동하고 타이머를 처음부터
        buttons.forEach((btn, k) => {
            btn.addEventListener('click', () => (k === current ? (elapsed = 0) : show(k)));
        });

        // 정지/재생 토글
        toggle.addEventListener('click', () => {
            paused = !paused;
            toggle.classList.toggle('paused', paused);
            toggle.setAttribute('aria-label', paused ? '재생' : '일시정지');
        });

        // WORK 섹션이 화면에 보일 때만 진행
        if ('IntersectionObserver' in window) {
            new IntersectionObserver(entries => {
                inView = entries[0].isIntersecting;
            }, { threshold: 0.5 }).observe(section);
        } else {
            inView = true;
        }

        requestAnimationFrame(tick);
    })();

    /* ===== 3. 페이지 네비게이터: 현재 섹션 표시, 배경색에 따라 색 반전, 클릭 시 해당 섹션으로 이동 ===== */
    (function () {
        const nav = document.querySelector('.page_nav');
        const links = [...nav.querySelectorAll('a')];
        const sections = [...document.querySelectorAll('.banner, .content, .content3')];
        const footer = document.querySelector('footer');

        const DARK = [false, false, true, false];                     // WORK는 어두운 배경 -> 흰색
        const COLORS = ['#2e3091', '#f16548', '#ffffff', '#00a0e3'];  // 섹션별 활성 색

        function update() {
            const mid = window.innerHeight / 2;
            let cur = 0;
            sections.forEach((s, k) => { if (s.getBoundingClientRect().top <= mid) cur = k; });

            nav.style.setProperty('--pn-c', DARK[cur] ? '#ffffff' : '#333');
            nav.style.setProperty('--pn-a', COLORS[cur]);
            links.forEach((a, k) => a.classList.toggle('on', k === cur));

            // 푸터 구간에서는 숨김
            nav.classList.toggle('hide', !!footer && footer.getBoundingClientRect().top < mid);
        }

        links.forEach((a, i) => {
            a.addEventListener('click', e => {
                e.preventDefault();
                const s = sections[i];
                const margin = parseFloat(getComputedStyle(s).marginTop) || 0;
                const maxY = Math.max(0, document.documentElement.scrollHeight - window.innerHeight);
                const y = Math.max(0, Math.min(maxY, Math.round(s.getBoundingClientRect().top + window.scrollY - margin)));
                window.scrollTo({ top: y, behavior: 'smooth' });
            });
        });

        window.addEventListener('scroll', update, { passive: true });
        window.addEventListener('resize', update);
        update();
    })();
}).catch(console.error);

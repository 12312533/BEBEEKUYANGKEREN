/**
 * PROUD OF U BEBEE - Interactive Digital Love Letter
 * Senior Front-End Architecture & Audio Management
 */

document.addEventListener('DOMContentLoaded', () => {
    
    /* ================= 1. LOADING SCREEN & INIT ================= */
    const loadingScreen = document.getElementById('loading-screen');
    const progressFill = document.getElementById('progress-fill');
    const loadingPercent = document.getElementById('loading-percent');
    const mainContent = document.getElementById('main-content');

    let loadProgress = 0;
    const loadingInterval = setInterval(() => {
        loadProgress += Math.floor(Math.random() * 15) + 5;
        if (loadProgress >= 100) {
            loadProgress = 100;
            clearInterval(loadingInterval);
            
            // Loading selesai -> Fade out dan mulai BGM
            setTimeout(() => {
                loadingScreen.style.opacity = '0';
                loadingScreen.style.visibility = 'hidden';
                mainContent.style.opacity = '1';
                
                // Coba putar BGM otomatis
                initSmartAudio();
                triggerConfetti();
            }, 500);
        }
        progressFill.style.width = `${loadProgress}%`;
        loadingPercent.textContent = `${loadProgress}%`;
    }, 150);


    /* ================= 2. SMART AUDIO SYSTEM (CRITICAL) ================= */
    const bgmAudio = document.getElementById('bgm-audio');
    const playerAudio = document.getElementById('player-audio');
    const videoElement = document.getElementById('special-video');
    
    const bgmToggleBtn = document.getElementById('bgm-toggle');
    const bgmVolumeSlider = document.getElementById('bgm-volume');
    const musicPlayerCard = document.querySelector('.music-player-card');
    const btnPlayMusic = document.getElementById('btn-play-music');
    const btnPlayVideo = document.getElementById('btn-play-video');
    const videoOverlay = document.getElementById('video-overlay');

    let bgmTargetVolume = 0.30; // 30% default
    let isBgmMutedBySystem = false;
    let fadeInterval = null;

    // Fungsi Fade Audio Halus (Tanpa Potongan Tiba-tiba)
    function fadeAudio(audioEl, targetVol, duration = 700, onComplete = null) {
        if (fadeInterval) clearInterval(fadeInterval);
        
        const stepTime = 25; // 40fps updates
        const steps = duration / stepTime;
        const volStep = (targetVol - audioEl.volume) / steps;

        fadeInterval = setInterval(() => {
            let newVol = audioEl.volume + volStep;
            if ((volStep > 0 && newVol >= targetVol) || (volStep < 0 && newVol <= targetVol)) {
                audioEl.volume = Math.max(0, Math.min(1, targetVol));
                clearInterval(fadeInterval);
                if (onComplete) onComplete();
            } else {
                audioEl.volume = Math.max(0, Math.min(1, newVol));
            }
        }, stepTime);
    }

    // Inisialisasi Audio saat Website Dibuka
    function initSmartAudio() {
        bgmAudio.volume = bgmTargetVolume;
        bgmAudio.play().then(() => {
            bgmToggleBtn.classList.add('playing');
        }).catch(() => {
            // Jika browser memblokir autoplay, tunggu interaksi pertama user
            const enableAudioOnce = () => {
                bgmAudio.play();
                bgmToggleBtn.classList.add('playing');
                document.removeEventListener('click', enableAudioOnce);
                document.removeEventListener('touchstart', enableAudioOnce);
            };
            document.addEventListener('click', enableAudioOnce);
            document.addEventListener('touchstart', enableAudioOnce);
        });
    }

    // Kontrol BGM Widget (Pojok Kanan Bawah)
    bgmToggleBtn.addEventListener('click', () => {
        if (bgmAudio.paused) {
            bgmAudio.play();
            bgmToggleBtn.classList.add('playing');
        } else {
            bgmAudio.pause();
            bgmToggleBtn.classList.remove('playing');
        }
    });

    bgmVolumeSlider.addEventListener('input', (e) => {
        bgmTargetVolume = e.target.value / 100;
        if (!isBgmMutedBySystem) {
            bgmAudio.volume = bgmTargetVolume;
        }
    });

    // ATURAN 1: Saat Music Player Diputar
    function playMusicPlayer() {
        // Pause Video jika sedang main
        if (!videoElement.paused) {
            videoElement.pause();
            videoOverlay.style.opacity = '1';
            videoOverlay.style.pointerEvents = 'auto';
        }

        // Fade out BGM
        isBgmMutedBySystem = true;
        fadeAudio(bgmAudio, 0, 700, () => { bgmAudio.pause(); });

        // Play Music
        playerAudio.play();
        musicPlayerCard.classList.add('playing');
        btnPlayMusic.textContent = '⏸ PAUSE';
    }

    function pauseMusicPlayer() {
        playerAudio.pause();
        musicPlayerCard.classList.remove('playing');
        btnPlayMusic.textContent = '▶ PLAY';

        // Fade in BGM kembali (jika video juga tidak main)
        if (videoElement.paused) {
            isBgmMutedBySystem = false;
            if (bgmToggleBtn.classList.contains('playing')) {
                bgmAudio.play();
                fadeAudio(bgmAudio, bgmTargetVolume, 700);
            }
        }
    }

    btnPlayMusic.addEventListener('click', () => {
        if (playerAudio.paused) {
            playMusicPlayer();
        } else {
            pauseMusicPlayer();
        }
    });

    playerAudio.addEventListener('ended', () => {
        pauseMusicPlayer();
    });

    // ATURAN 2: Saat Video Diputar
    btnPlayVideo.addEventListener('click', () => {
        // Pause Music Player jika sedang main
        if (!playerAudio.paused) {
            playerAudio.pause();
            musicPlayerCard.classList.remove('playing');
            btnPlayMusic.textContent = '▶ PLAY';
        }

        // Fade out BGM
        isBgmMutedBySystem = true;
        fadeAudio(bgmAudio, 0, 700, () => { bgmAudio.pause(); });

        // Play Video
        videoOverlay.style.opacity = '0';
        videoOverlay.style.pointerEvents = 'none';
        videoElement.play();
    });

    videoElement.addEventListener('pause', () => {
        videoOverlay.style.opacity = '1';
        videoOverlay.style.pointerEvents = 'auto';

        // Kembalikan BGM jika Music Player tidak main
        if (playerAudio.paused) {
            isBgmMutedBySystem = false;
            if (bgmToggleBtn.classList.contains('playing')) {
                bgmAudio.play();
                fadeAudio(bgmAudio, bgmTargetVolume, 700);
            }
        }
    });

    videoElement.addEventListener('ended', () => {
        videoElement.pause();
    });

    // Music Player Progress Bar Update
    const playerProgress = document.getElementById('player-progress');
    const currentTimeEl = document.getElementById('current-time');
    const totalTimeEl = document.getElementById('total-time');
    const progressBarContainer = document.getElementById('player-progress-container');

    playerAudio.addEventListener('timeupdate', () => {
        const { currentTime, duration } = playerAudio;
        if (duration) {
            const progressPercent = (currentTime / duration) * 100;
            playerProgress.style.width = `${progressPercent}%`;
            currentTimeEl.textContent = formatTime(currentTime);
            totalTimeEl.textContent = formatTime(duration);
        }
    });

    progressBarContainer.addEventListener('click', (e) => {
        const width = progressBarContainer.clientWidth;
        const clickX = e.offsetX;
        const duration = playerAudio.duration;
        playerAudio.currentTime = (clickX / width) * duration;
    });

    function formatTime(time) {
        const min = Math.floor(time / 60);
        const sec = Math.floor(time % 60);
        return `${min}:${sec < 10 ? '0' : ''}${sec}`;
    }


    /* ================= 3. SURAT DIGITAL (TYPEWRITER & WEB AUDIO SYNTH) ================= */
    const typeSoundBtn = document.getElementById('toggle-type-sound');
    let isSoundOn = true;

    typeSoundBtn.addEventListener('click', () => {
        isSoundOn = !isSoundOn;
        typeSoundBtn.textContent = isSoundOn ? '🔊 Suara Ketikan: ON' : '🔇 Suara Ketikan: OFF';
        typeSoundBtn.classList.toggle('active', isSoundOn);
    });

    // Web Audio API untuk suara klik lembut (Tidak perlu file eksternal!)
    const audioCtx = new (window.AudioContext || window.webkitAudioContext)();
    function playTypeClick() {
        if (!isSoundOn || audioCtx.state === 'suspended') return;
        try {
            const osc = audioCtx.createOscillator();
            const gain = audioCtx.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(600 + Math.random() * 200, audioCtx.currentTime);
            gain.gain.setValueAtTime(0.015, audioCtx.currentTime);
            gain.gain.exponentialRampToValueAtTime(0.001, audioCtx.currentTime + 0.04);
            osc.connect(gain);
            gain.connect(audioCtx.destination);
            osc.start();
            osc.stop(audioCtx.currentTime + 0.04);
        } catch(e) {}
    }

    // Teks Surat 1 (Membahas perjuangan sidang dengan bahasa sangat lembut)
    const letter1Text = `Halo sayangku, Bebeee... ❤️\n\nSayangg kamu keren bangett sayanggg.. .\n\nAku tahu betul gimana beratnya proses yang kamu jalani sampai ada di titik ini. Rasa lelah yang menumpuk, revisi yang seolah nggak ada habisnya, rasa takut yang sering muncul diam-diam di malam hari, sampai pikiran yang overthinking apakah semua akan berjalan lancar atau nggak. Aku merhatiin semuanya, sayang. Dan aku peduli.\n\nAku peduli sama pikiranmu yang sering capek memikirkan ekspektasi. Aku peduli sama badanmu yang sering kurang tidur karena harus ngejar target. Dan aku paling peduli sama hatimu yang harus tetap kuat di saat semuanya terasa berat.\n\nSayang... aku bangga banget sama semua usahamu. Bangga melihat kamu nggak menyerah meski sering ingin menyerah. Kamu itu luar biasa hebat, kamu jauh lebih kuat dari yang kamu bayangkan. Mulai hari ini, tolong jangan terlalu keras lagi sama diri kamu sendiri ya? Kamu udah melangkah sejauh ini dengan sangat baik. Istirahatlah, tarik napas dalam-dalam, dan rayakan pencapaianmu. Aku akan selalu ada di sini, jadi pendukung nomor satumu. ❤️`;

    // Teks Penutup (Verbatim sesuai prompt)
    const letter2Text = `Sayang I'm proud of u, setiap kali kamu menyelesaikan sesuatu, rasanya ada yang berbeda dari kamu. Kamu tumbuh jadi perempuan yang terlampau manis, menggemaskan, lucu, dan atraktif. Tapi di balik semua itu, aku juga memahami kalau ada jiwa yang sedang berjuang. Jiwa yang sering kali memikirkan banyak hal. Makasih yaa... bukan cuma makasih sama kamu. Tapi aku juga ingin berterima kasih kepada jiwa, raga, dan pikiranmu yang sudah menemani kamu sampai sejauh ini. Aku tahu perjalanan menuju sidang tidak mudah, tapi kamu berhasil terus melangkah meski sering merasa lelah. Aku bangga sama setiap usaha kecil yang mungkin tidak pernah orang lain lihat. Jangan terlalu keras pada dirimu sendiri, karena buatku kamu sudah lebih dari cukup. Istirahatlah ketika lelah, tersenyumlah ketika mampu, dan ingat kalau selalu ada seseorang yang diam-diam mendoakanmu agar semua berjalan baik. Sayang... I love you. Aku bangga sama kamu. Bangga dengan semua prosesmu, keberanianmu, dan semua hal kecil yang membuatmu menjadi diri kamu hari ini. ❤️`;

    function typeWriter(elementId, text, cursorId, speed = 35, onComplete = null) {
        const el = document.getElementById(elementId);
        const cursor = document.getElementById(cursorId);
        let i = 0;
        el.textContent = '';

        function type() {
            if (i < text.length) {
                el.textContent += text.charAt(i);
                if (text.charAt(i) !== ' ' && text.charAt(i) !== '\n') {
                    playTypeClick();
                }
                i++;
                setTimeout(type, speed);
            } else {
                if (cursor) cursor.style.display = 'none';
                if (onComplete) onComplete();
            }
        }
        type();
    }

    // Trigger Typewriter saat di-scroll ke section (Intersection Observer)
    const observerOptions = { threshold: 0.3 };
    
    let letter1Typed = false;
    const letterObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting && !letter1Typed) {
                letter1Typed = true;
                typeWriter('typewriter-text-1', letter1Text, 'cursor-1', 35);
            }
        });
    }, observerOptions);
    letterObserver.observe(document.getElementById('letter-section'));

    let letter2Typed = false;
    const closingObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting && !letter2Typed) {
                letter2Typed = true;
                typeWriter('typewriter-text-2', letter2Text, 'cursor-2', 40, () => {
                    // Setelah selesai mengetik surat terakhir -> ledakan cinta & confetti
                    triggerHeartRain();
                    triggerConfetti();
                });
            }
        });
    }, observerOptions);
    closingObserver.observe(document.getElementById('closing-section'));


    /* ================= 4. CANVAS PARTICLE SYSTEM (60 FPS) ================= */
    const canvas = document.getElementById('particle-canvas');
    const ctx = canvas.getContext('2d');
    
    function resizeCanvas() {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
    }
    window.addEventListener('resize', resizeCanvas);
    resizeCanvas();

    const particles = [];
    const symbols = ['❤️', '✨', '🌸', '🌼', '⭐'];

    class Particle {
        constructor() {
            this.reset();
        }
        reset() {
            this.x = Math.random() * canvas.width;
            this.y = canvas.height + 50;
            this.size = Math.random() * 16 + 10;
            this.speedY = Math.random() * 1.5 + 0.5;
            this.speedX = (Math.random() - 0.5) * 0.8;
            this.symbol = symbols[Math.floor(Math.random() * symbols.length)];
            this.opacity = Math.random() * 0.6 + 0.2;
            this.rotation = Math.random() * 360;
            this.rotSpeed = (Math.random() - 0.5) * 2;
        }
        update() {
            this.y -= this.speedY;
            this.x += this.speedX;
            this.rotation += this.rotSpeed;
            if (this.y < -50) this.reset();
        }
        draw() {
            ctx.save();
            ctx.translate(this.x, this.y);
            ctx.rotate((this.rotation * Math.PI) / 180);
            ctx.globalAlpha = this.opacity;
            ctx.font = `${this.size}px serif`;
            ctx.fillText(this.symbol, -this.size / 2, -this.size / 2);
            ctx.restore();
        }
    }

    for (let i = 0; i < 25; i++) {
        particles.push(new Particle());
    }

    function animateParticles() {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        particles.forEach(p => {
            p.update();
            p.draw();
        });
        requestAnimationFrame(animateParticles);
    }
    animateParticles();


    /* ================= 5. INTERACTIVE EFFECTS & CONFETTI ================= */
    function triggerConfetti() {
        for (let i = 0; i < 40; i++) {
            const conf = document.createElement('div');
            conf.textContent = symbols[Math.floor(Math.random() * symbols.length)];
            conf.style.position = 'fixed';
            conf.style.left = `${Math.random() * 100}vw`;
            conf.style.top = '-50px';
            conf.style.fontSize = `${Math.random() * 20 + 15}px`;
            conf.style.zIndex = '999';
            conf.style.pointerEvents = 'none';
            conf.style.transition = `all ${Math.random() * 3 + 2}s cubic-bezier(0.25, 1, 0.5, 1)`;
            document.body.appendChild(conf);

            setTimeout(() => {
                conf.style.top = '105vh';
                conf.style.transform = `rotate(${Math.random() * 720}deg) translateX(${(Math.random() - 0.5) * 200}px)`;
                conf.style.opacity = '0';
            }, 50);

            setTimeout(() => conf.remove(), 5000);
        }
    }

    function triggerHeartRain() {
        const container = document.getElementById('hearts-explosion');
        for (let i = 0; i < 20; i++) {
            setTimeout(() => {
                const heart = document.createElement('div');
                heart.textContent = '❤️';
                heart.style.position = 'absolute';
                heart.style.left = `${Math.random() * 100}%`;
                heart.style.bottom = '0';
                heart.style.fontSize = `${Math.random() * 30 + 20}px`;
                heart.style.animation = `floatUp 3s forwards ease-out`;
                container.appendChild(heart);
                setTimeout(() => heart.remove(), 3000);
            }, i * 150);
        }
    }

    // Scroll Down Button
    document.getElementById('scroll-btn').addEventListener('click', () => {
        window.scrollBy({ top: window.innerHeight * 0.85, behavior: 'smooth' });
    });

    // Replay Button di Akhir
    document.getElementById('btn-replay').addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
        triggerConfetti();
    });
});
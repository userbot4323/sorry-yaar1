/* ==========================================================================
   1. PARTICLES INITIALIZATION
   ========================================================================== */
tsParticles.load("tsparticles", {
    fpsLimit: 60,
    background: { color: { value: "transparent" } },
    particles: {
        number: { value: 60, density: { enable: true, value_area: 800 } }, // Less particles for mobile perf
        color: { value: ["#ffffff", "#ff1493", "#00ffff"] },
        shape: { type: "circle" },
        opacity: { value: 0.5, random: true },
        size: { value: 3, random: true },
        move: { enable: true, speed: 1, direction: "none", random: true, out_mode: "out" }
    },
    interactivity: {
        events: { onhover: { enable: true, mode: "bubble" }, resize: true },
        modes: { bubble: { distance: 150, size: 6, duration: 2, opacity: 0.8 } }
    },
    retina_detect: true
});

/* ==========================================================================
   2. VIEW 1: DYNAMIC WORD-BY-WORD REVEAL
   ========================================================================== */
const apologyTextRaw = "Suno meri sabse pyaari (aur thodi si nautanki) dost... Mujhe pata hai tu gussa hai, aur banta bhi hai kyuki maine gadbad ki thi. Lekin tu jaanti hai na ki tere bina mera drama aur gossip dono adhoora hai? Promise karta hu aage se aisi bewakoofi nahi hogi. Apni is solid dosti ko ek choti si galti ke liye kharab mat hone de. Maaf kar de na apne is gadhe ko? 🥺 Tere bina momos khane me maza nahi aayega yaar!";

const textContainer = document.getElementById('animated-text');
const words = apologyTextRaw.split(' ');

words.forEach((word) => {
    const span = document.createElement('span');
    span.className = 'word';
    span.innerText = word + ' ';
    
    const lowerWord = word.toLowerCase();
    if(lowerWord.includes('dost') || lowerWord.includes('gossip') || lowerWord.includes('momos') || lowerWord.includes('drama')) {
        span.classList.add('highlight');
    }
    if(lowerWord.includes('pyaari') || lowerWord.includes('nautanki') || lowerWord.includes('solid')) {
        span.classList.add('pink');
    }
    textContainer.appendChild(span);
});

let wordIndex = 0;
const wordSpans = document.querySelectorAll('.word');

function startWordReveal() {
    if (wordIndex < wordSpans.length) {
        wordSpans[wordIndex].classList.add('visible');
        wordIndex++;
        setTimeout(startWordReveal, 50); // Faster, smoother
    } else {
        setTimeout(() => {
            document.getElementById('emotion-progress').classList.remove('hidden');
            simulateUpload();
        }, 500);
    }
}

setTimeout(startWordReveal, 400);

function simulateUpload() {
    const bar = document.getElementById('upload-bar');
    const pct = document.getElementById('upload-pct');
    let progress = 0;
    
    const uploadInterval = setInterval(() => {
        progress += Math.floor(Math.random() * 10) + 5;
        if (progress > 100) progress = 100;
        
        bar.style.width = `${progress}%`;
        pct.innerText = `${progress}%`;
        
        if (progress === 100) {
            clearInterval(uploadInterval);
            setTimeout(() => {
                document.getElementById('emotion-progress').classList.add('hidden');
                document.getElementById('btn-start-game').classList.remove('hidden');
            }, 500);
        }
    }, 150);
}

function switchView(fromId, toId) {
    const from = document.getElementById(fromId);
    const to = document.getElementById(toId);
    
    from.classList.remove('active');
    from.classList.add('exit');
    
    setTimeout(() => {
        from.classList.add('hidden');
        from.classList.remove('exit');
        to.classList.remove('hidden');
        requestAnimationFrame(() => {
            requestAnimationFrame(() => {
                to.classList.add('active');
            });
        });
    }, 500);
}

document.getElementById('btn-start-game').addEventListener('click', () => {
    switchView('view-text', 'view-boss');
    initBossFight();
});

/* ==========================================================================
   3. VIEW 2: EVASIVE BUTTON (MOBILE FRIENDLY)
   ========================================================================== */
const btnNo = document.getElementById('boss-no');
const btnYes = document.getElementById('boss-yes');
const arena = document.getElementById('battle-arena');

let bossData = {
    x: 0, y: 0,
    vx: 0, vy: 0,
    width: 120, height: 50,
    escapeCount: 0,
    isPhysicsActive: false
};

function initBossFight() {
    // Start at bottom
    bossData.x = arena.clientWidth / 2;
    bossData.y = arena.clientHeight * 0.75;
    btnNo.style.left = bossData.x + 'px';
    btnNo.style.top = bossData.y + 'px';
    
    // Calculate button width properly on mobile
    bossData.width = btnNo.offsetWidth;
    bossData.height = btnNo.offsetHeight;
    
    bossData.isPhysicsActive = true;
    requestAnimationFrame(bossPhysicsLoop);
}

let mouseX = -1000; let mouseY = -1000;

function updateMousePos(clientX, clientY) {
    const rect = arena.getBoundingClientRect();
    mouseX = clientX - rect.left;
    mouseY = clientY - rect.top;
}

arena.addEventListener('mousemove', (e) => updateMousePos(e.clientX, e.clientY));
arena.addEventListener('touchmove', (e) => {
    // Prevent scrolling when playing game
    e.preventDefault();
    updateMousePos(e.touches[0].clientX, e.touches[0].clientY);
}, { passive: false });
arena.addEventListener('mouseleave', () => { mouseX = -1000; mouseY = -1000; });
arena.addEventListener('touchend', () => { mouseX = -1000; mouseY = -1000; });

const funnyNoTexts = ["NAHI 😤", "Hatt!", "Pakad mujhe!", "Slow! 🐢", "Yaha hu!", "Nup."];

function bossPhysicsLoop() {
    if(!bossData.isPhysicsActive) return;

    const dx = bossData.x - mouseX;
    const dy = bossData.y - mouseY;
    const dist = Math.sqrt(dx*dx + dy*dy);
    
    // Repulsion radius smaller for mobile
    const repulseRadius = 100;
    
    if (dist < repulseRadius) {
        const force = (repulseRadius - dist) / 5;
        bossData.vx += (dx / dist) * force;
        bossData.vy += (dy / dist) * force;
        
        bossData.escapeCount++;
        if(bossData.escapeCount % 10 === 0) {
            btnNo.innerHTML = `<span>${funnyNoTexts[Math.floor(Math.random()*funnyNoTexts.length)]}</span>`;
            createFakeButton();
            // Recalculate width if text changed
            bossData.width = btnNo.offsetWidth;
        }
    }
    
    // Friction
    bossData.vx *= 0.85;
    bossData.vy *= 0.85;
    
    // Random wander
    bossData.vx += (Math.random() - 0.5) * 2;
    bossData.vy += (Math.random() - 0.5) * 2;
    
    bossData.x += bossData.vx;
    bossData.y += bossData.vy;
    
    // Bounds (Mobile safe)
    let wHalf = bossData.width / 2;
    let hHalf = bossData.height / 2;
    
    if(bossData.x < wHalf) { bossData.x = wHalf; bossData.vx *= -1; }
    if(bossData.x > arena.clientWidth - wHalf) { bossData.x = arena.clientWidth - wHalf; bossData.vx *= -1; }
    if(bossData.y < hHalf) { bossData.y = hHalf; bossData.vy *= -1; }
    if(bossData.y > arena.clientHeight - hHalf) { bossData.y = arena.clientHeight - hHalf; bossData.vy *= -1; }
    
    btnNo.style.left = bossData.x + 'px';
    btnNo.style.top = bossData.y + 'px';
    
    if(bossData.escapeCount > 60) {
        bossData.isPhysicsActive = false;
        btnNo.innerHTML = "<span>ACHA BABA MAAF KIYA 😭</span>";
        btnNo.style.transition = "all 0.5s ease";
        btnNo.style.transform = "translate(-50%, -50%)";
        btnNo.style.left = "50%";
        btnNo.style.top = "80%";
        btnNo.onclick = () => btnYes.click();
    } else {
        requestAnimationFrame(bossPhysicsLoop);
    }
}

function createFakeButton() {
    if (document.querySelectorAll('.fake-no-btn').length > 3) return;
    const fake = document.createElement('div');
    fake.className = 'fake-no-btn';
    fake.innerText = "NAHI 😤";
    fake.style.left = bossData.x + 'px';
    fake.style.top = bossData.y + 'px';
    
    const a = Math.random() * Math.PI * 2;
    const v = 6;
    let fx = bossData.x; let fy = bossData.y;
    
    arena.appendChild(fake);
    
    const fakeAnim = setInterval(() => {
        fx += Math.cos(a) * v;
        fy += Math.sin(a) * v;
        fake.style.left = fx + 'px';
        fake.style.top = fy + 'px';
        if(fx < -50 || fx > arena.clientWidth+50 || fy < -50 || fy > arena.clientHeight+50) {
            clearInterval(fakeAnim);
            fake.remove();
        }
    }, 20);
}

btnYes.addEventListener('click', () => {
    bossData.isPhysicsActive = false; 
    switchView('view-boss', 'view-success');
    fireUltimateConfetti();
});

/* ==========================================================================
   4. SUCCESS CONFETTI
   ========================================================================== */
function fireUltimateConfetti() {
    if (typeof confetti !== 'function') return;

    const duration = 5 * 1000;
    const animationEnd = Date.now() + duration;
    const defaults = { startVelocity: 30, spread: 360, ticks: 60, zIndex: 100, colors: ['#8a2be2', '#ff1493', '#00ffff', '#ffffff'] };

    function randomInRange(min, max) {
        return Math.random() * (max - min) + min;
    }

    confetti(Object.assign({}, defaults, { particleCount: 100, origin: { y: 0.6 } }));

    const interval = setInterval(function() {
        const timeLeft = animationEnd - Date.now();
        if (timeLeft <= 0) return clearInterval(interval);

        const particleCount = 40 * (timeLeft / duration);
        confetti(Object.assign({}, defaults, { particleCount,
            origin: { x: randomInRange(0.1, 0.3), y: Math.random() - 0.2 }
        }));
        confetti(Object.assign({}, defaults, { particleCount,
            origin: { x: randomInRange(0.7, 0.9), y: Math.random() - 0.2 }
        }));
    }, 250);
}

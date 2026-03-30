// ===== Scroll Progress Bar =====
const scrollProgress = document.querySelector('.scroll-progress');
if (scrollProgress) {
    window.addEventListener('scroll', () => {
        const scrollTop = window.scrollY;
        const docHeight = document.documentElement.scrollHeight - window.innerHeight;
        const scrollPercent = docHeight > 0 ? (scrollTop / docHeight) * 100 : 0;
        scrollProgress.style.width = scrollPercent + '%';
    });
}

// ===== Navbar Scroll Effect =====
const navbar = document.querySelector('.navbar');
if (navbar) {
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    });
}

// ===== Hamburger Menu =====
const hamburger = document.querySelector('.hamburger');
const navLinks = document.querySelector('.nav-links');

if (hamburger && navLinks) {
    hamburger.addEventListener('click', () => {
        hamburger.classList.toggle('active');
        navLinks.classList.toggle('open');
    });

    // Close menu on link click
    navLinks.querySelectorAll('a').forEach(link => {
        link.addEventListener('click', () => {
            hamburger.classList.remove('active');
            navLinks.classList.remove('open');
        });
    });
}

// ===== Fade-in Animation (Intersection Observer) =====
const fadeElements = document.querySelectorAll('.fade-in');
if (fadeElements.length > 0) {
    const fadeObserver = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add('visible');
                fadeObserver.unobserve(entry.target);
            }
        });
    }, { threshold: 0.1 });

    fadeElements.forEach(el => fadeObserver.observe(el));
}

// ===== Copy to Clipboard =====
document.addEventListener('click', (e) => {
    if (e.target.classList.contains('copy-btn')) {
        const template = e.target.closest('.prompt-template');
        const code = template.querySelector('pre').textContent;
        navigator.clipboard.writeText(code).then(() => {
            e.target.textContent = 'Copied!';
            e.target.classList.add('copied');
            setTimeout(() => {
                e.target.textContent = 'Copy';
                e.target.classList.remove('copied');
            }, 2000);
        });
    }
});

// ===== localStorage Helpers =====
const Storage = {
    get(key) {
        try {
            const val = localStorage.getItem(key);
            return val ? JSON.parse(val) : null;
        } catch {
            return null;
        }
    },
    set(key, value) {
        try {
            localStorage.setItem(key, JSON.stringify(value));
        } catch {
            // localStorage not available
        }
    },
    remove(key) {
        try {
            localStorage.removeItem(key);
        } catch {
            // ignore
        }
    }
};

// ===== Progress Badge Updater =====
function updateProgressBadges() {
    const days = ['day1', 'day2', 'day3', 'final'];
    days.forEach(day => {
        const submitted = Storage.get(`exam_${day}_submitted`);
        const link = document.querySelector(`.nav-links a[href="${day === 'final' ? 'final-exam' : day}.html"]`);
        if (link && submitted) {
            if (!link.querySelector('.badge')) {
                const badge = document.createElement('span');
                badge.className = 'badge';
                link.appendChild(badge);
            }
        }
    });
}

// Run on page load
updateProgressBadges();

// ===== Smooth Scroll for Anchor Links =====
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        const targetId = this.getAttribute('href');
        if (targetId === '#') return;
        const target = document.querySelector(targetId);
        if (target) {
            e.preventDefault();
            target.scrollIntoView({ behavior: 'smooth' });
        }
    });
});

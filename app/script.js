// Mobile Menu Toggle
const menuBtn = document.getElementById('mobile-menu-btn');
const mobileMenu = document.getElementById('mobile-menu');

menuBtn.addEventListener('click', () => {
    setMobileMenuOpen(menuBtn.getAttribute('aria-expanded') !== 'true');
});

function setMobileMenuOpen(isOpen) {
    mobileMenu.classList.toggle('is-open', isOpen);
    mobileMenu.setAttribute('aria-hidden', String(!isOpen));
    mobileMenu.inert = !isOpen;
    menuBtn.setAttribute('aria-expanded', String(isOpen));
}

// Close mobile menu on link click
document.querySelectorAll('#mobile-menu a').forEach(link => {
    link.addEventListener('click', () => {
        setMobileMenuOpen(false);
    });
});

// Highlight the navigation link for the section currently near the top of the page.
const navigationLinks = document.querySelectorAll('.nav-link, .mobile-nav-link');
const navigationTargets = [...new Set([...navigationLinks].map(link => link.getAttribute('href')))]
    .map(href => document.querySelector(href))
    .filter(Boolean);

function updateActiveNavigation() {
    const activationLine = 120;
    let activeTarget = null;

    for (const target of navigationTargets) {
        if (target.getBoundingClientRect().top <= activationLine) {
            activeTarget = target;
        } else {
            break;
        }
    }

    navigationLinks.forEach(link => {
        const isActive = activeTarget && link.getAttribute('href') === `#${activeTarget.id}`;
        if (isActive) {
            link.setAttribute('aria-current', 'location');
        } else {
            link.removeAttribute('aria-current');
        }
    });
}

window.addEventListener('scroll', updateActiveNavigation, { passive: true });
window.addEventListener('resize', updateActiveNavigation);
updateActiveNavigation();

// Reveal the visible hero introduction as typed text, unless reduced motion is preferred.
const reducedMotionPreference = window.matchMedia('(prefers-reduced-motion: reduce)');
const visibleHeroCopy = [...document.querySelectorAll('[data-typewriter]')]
    .find(element => element.getClientRects().length > 0);

if (visibleHeroCopy && !reducedMotionPreference.matches) {
    const fullText = visibleHeroCopy.textContent.trim();
    const characters = [...fullText];
    let characterIndex = 0;
    let typingTimer;

    visibleHeroCopy.textContent = '';

    const typeNextCharacter = () => {
        if (reducedMotionPreference.matches) {
            visibleHeroCopy.textContent = fullText;
            return;
        }

        visibleHeroCopy.textContent += characters[characterIndex];
        characterIndex += 1;

        if (characterIndex < characters.length) {
            typingTimer = window.setTimeout(typeNextCharacter, 24);
        }
    };

    reducedMotionPreference.addEventListener('change', event => {
        if (event.matches) {
            window.clearTimeout(typingTimer);
            visibleHeroCopy.textContent = fullText;
        }
    }, { once: true });

    typingTimer = window.setTimeout(typeNextCharacter, 160);
}

// Handle Contact Form Submission
function handleFormSubmit(e) {
    e.preventDefault();
    const form = document.getElementById('contactForm');
    const successMsg = document.getElementById('contact-success');
    const errorMsg = document.getElementById('contact-error');
    const submitButton = document.getElementById('contact-submit');
    const submitLabel = submitButton.textContent;

    successMsg.classList.add('hidden');
    errorMsg.classList.add('hidden');
    submitButton.disabled = true;
    submitButton.textContent = 'Envoi en cours…';

    fetch('/api/contact', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(Object.fromEntries(new FormData(form))),
    })
        .then(async (response) => {
            if (!response.ok) {
                throw new Error('Contact form submission failed');
            }

            successMsg.classList.remove('hidden');
            form.reset();
        })
        .catch(() => {
            errorMsg.classList.remove('hidden');
        })
        .finally(() => {
            submitButton.disabled = false;
            submitButton.textContent = submitLabel;
        });
}

document
    .getElementById("contactForm")
    .addEventListener("submit", handleFormSubmit);

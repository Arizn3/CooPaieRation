// Mobile Menu Toggle
const menuBtn = document.getElementById('mobile-menu-btn');
const mobileMenu = document.getElementById('mobile-menu');

menuBtn.addEventListener('click', () => {
    mobileMenu.classList.toggle('hidden');
});

// Close mobile menu on link click
document.querySelectorAll('#mobile-menu a').forEach(link => {
    link.addEventListener('click', () => {
        mobileMenu.classList.add('hidden');
    });
});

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


// NOSSO CANTINHO ❤️

// Animação suave ao aparecerem os cartões
document.addEventListener("DOMContentLoaded", () => {

    const cards = document.querySelectorAll(".card");

    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.classList.add("visible");
            }
        });
    }, {
        threshold: 0.15
    });

    cards.forEach(card => {
        observer.observe(card);
    });

    // Atualizar automaticamente o ano do rodapé
    const footerYear = document.querySelector("footer p");

    if (footerYear) {
        footerYear.textContent =
            `© ${new Date().getFullYear()} Nosso Cantinho`;
    }

});

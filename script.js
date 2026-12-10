// NOSSO CANTINHO ❤️

// Criar e armazenar o espaço do casal
document.addEventListener("DOMContentLoaded", () => {

    const form = document.getElementById("coupleForm");

    if (form) {
        form.addEventListener("submit", (event) => {
            event.preventDefault();

            const nameOne = document.getElementById("nameOne").value.trim();
            const nameTwo = document.getElementById("nameTwo").value.trim();
            const relationshipDate = document.getElementById("relationshipDate").value;

            if (!nameOne || !nameTwo || !relationshipDate) {
                alert("Preencha todos os campos!");
                return;
            }

            const couple = {
                nameOne: nameOne,
                nameTwo: nameTwo,
                relationshipDate: relationshipDate,
                createdAt: new Date().toISOString()
            };

            localStorage.setItem(
                "nossoCantinho",
                JSON.stringify(couple)
            );

            window.location.href = "nosso-espaco.html";
        });
    }

    // Atualizar ano do rodapé
    const footerYear = document.querySelector("footer p");

    if (footerYear) {
        footerYear.textContent =
            `© ${new Date().getFullYear()} Nosso Cantinho`;
    }

});

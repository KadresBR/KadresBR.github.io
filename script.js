// NOSSO CANTINHO ❤️

document.addEventListener("DOMContentLoaded", () => {

    const form = document.getElementById("coupleForm");

    // CADASTRO DO CASAL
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

            const date = new Date(relationshipDate + "T00:00:00");

            if (Number.isNaN(date.getTime()) || date > new Date()) {
                alert("Informe uma data válida!");
                return;
            }

            const couple = {
                nameOne,
                nameTwo,
                relationshipDate,
                createdAt: new Date().toISOString()
            };

            localStorage.setItem("nossoCantinho", JSON.stringify(couple));

            window.location.href = "nosso-espaco.html";
        });
    }

    // PAINEL DO CASAL
    const names = document.getElementById("coupleNames");

    if (names) {
        const couple = JSON.parse(
            localStorage.getItem("nossoCantinho") || "null"
        );

        if (!couple) {
            window.location.href = "criar-casal.html";
            return;
        }

        names.textContent = `${couple.nameOne} & ${couple.nameTwo}`;

        const start = couple.relationshipDate.split("-").map(Number);
        const startDate = new Date(start[0], start[1] - 1, start[2]);

        const startLabel = document.getElementById("relationshipStart");

        if (startLabel) {
            startLabel.textContent =
                `Desde ${startDate.toLocaleDateString("pt-BR")}`;
        }

        function atualizarContador() {
            const now = new Date();

            let cursor = new Date(startDate);
            let years = 0;
            let months = 0;

            while (true) {
                const next = new Date(cursor);
                next.setFullYear(next.getFullYear() + 1);

                if (next <= now) {
                    cursor = next;
                    years++;
                } else {
                    break;
                }
            }

            while (true) {
                const next = new Date(cursor);
                next.setMonth(next.getMonth() + 1);

                if (next <= now) {
                    cursor = next;
                    months++;
                } else {
                    break;
                }
            }

            const days = Math.floor(
                (now - cursor) / (1000 * 60 * 60 * 24)
            );

            document.getElementById("relationshipCounter").textContent =
                `${years} anos, ${months} meses e ${days} dias`;
        }

        atualizarContador();
        setInterval(atualizarContador, 60000);
    }

    // ATUALIZAR ANO DO RODAPÉ
    const footerYear = document.querySelector("footer p");

    if (footerYear) {
        footerYear.textContent =
            `© ${new Date().getFullYear()} Nosso Cantinho`;
    }

});

// SAIR DO ESPAÇO
function sairDoCantinho() {
    if (confirm("Deseja sair do seu cantinho?")) {
        window.location.href = "../index.html";
    }
}
// GALERIA DE FOTOGRAFIAS

const photoInput = document.getElementById("photoInput");
const photoGallery = document.getElementById("photoGallery");

if (photoInput && photoGallery) {

    let photos = JSON.parse(
        localStorage.getItem("nossoCantinhoFotos") || "[]"
    );

    function savePhotos() {
        localStorage.setItem(
            "nossoCantinhoFotos",
            JSON.stringify(photos)
        );
    }

    function renderGallery() {
        photoGallery.innerHTML = "";

        if (photos.length === 0) {
            photoGallery.innerHTML = `
                <div class="empty-gallery">
                    <span>♡</span>
                    <p>Suas lembranças aparecerão aqui.</p>
                </div>
            `;
            return;
        }

        photos.forEach((photo) => {
            const item = document.createElement("div");
            item.className = "photo-item";

            const img = document.createElement("img");
            img.src = photo.image;
            img.alt = "Fotografia do casal";

            const removeButton = document.createElement("button");
            removeButton.textContent = "Excluir fotografia";

            removeButton.addEventListener("click", () => {
                photos = photos.filter(p => p.id !== photo.id);
                savePhotos();
                renderGallery();
            });

            item.appendChild(img);
            item.appendChild(removeButton);
            photoGallery.appendChild(item);
        });
    }

    function compressImage(file) {
        return new Promise((resolve, reject) => {
            const reader = new FileReader();

            reader.onload = () => {
                const image = new Image();

                image.onload = () => {
                    const canvas = document.createElement("canvas");

                    const scale = Math.min(
                        1,
                        1000 / Math.max(image.width, image.height)
                    );

                    canvas.width = image.width * scale;
                    canvas.height = image.height * scale;

                    const context = canvas.getContext("2d");

                    context.drawImage(
                        image,
                        0,
                        0,
                        canvas.width,
                        canvas.height
                    );

                    resolve(
                        canvas.toDataURL("image/jpeg", 0.72)
                    );
                };

                image.onerror = reject;
                image.src = reader.result;
            };

            reader.onerror = reject;
            reader.readAsDataURL(file);
        });
    }

    photoInput.addEventListener("change", async () => {
        const files = Array.from(photoInput.files);

        for (const file of files) {
            if (!file.type.startsWith("image/")) continue;

            try {
                const compressed = await compressImage(file);

                const newPhoto = {
                    id: Date.now() + Math.random(),
                    image: compressed
                };

                photos.push(newPhoto);

                try {
                    savePhotos();
                } catch (error) {
                    photos.pop();

                    alert(
                        "O armazenamento está cheio. Tente adicionar menos fotografias."
                    );
                    break;
                }

            } catch (error) {
                alert("Não foi possível carregar uma das fotografias.");
            }
        }

        photoInput.value = "";
        renderGallery();
    });

    renderGallery();
}

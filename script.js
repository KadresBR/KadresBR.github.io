const STORAGE = {
    couple: "nc_couple",
    photos: "nc_photos",
    letters: "nc_letters",
    dates: "nc_dates",
    music: "nc_music"
};

function getData(key, fallback) {
    try {
        const value = localStorage.getItem(key);
        return value ? JSON.parse(value) : fallback;
    } catch {
        return fallback;
    }
}

function setData(key, value) {
    try {
        localStorage.setItem(key, JSON.stringify(value));
        return true;
    } catch {
        alert("Não foi possível salvar. O armazenamento pode estar cheio.");
        return false;
    }
}

function getCouple() {
    return getData(STORAGE.couple, null);
}

function sairDoCantinho() {
    window.location.href = "../index.html";
}

function formatDate(dateString) {
    const [year, month, day] = dateString.split("-").map(Number);

    return new Date(year, month - 1, day).toLocaleDateString("pt-BR");
}

/* CADASTRO */

const coupleForm = document.getElementById("coupleForm");

if (coupleForm) {
    coupleForm.addEventListener("submit", function(event) {
        event.preventDefault();

        const nameOne = document.getElementById("nameOne").value.trim();
        const nameTwo = document.getElementById("nameTwo").value.trim();
        const relationshipDate = document.getElementById("relationshipDate").value;

        if (!nameOne || !nameTwo || !relationshipDate) {
            alert("Preencha todos os campos.");
            return;
        }

        const selectedDate = new Date(relationshipDate + "T00:00:00");

        if (Number.isNaN(selectedDate.getTime()) || selectedDate > new Date()) {
            alert("Escolha uma data válida, que não esteja no futuro.");
            return;
        }

        const couple = {
            nameOne,
            nameTwo,
            relationshipDate,
            createdAt: new Date().toISOString()
        };

        if (!setData(STORAGE.couple, couple)) return;

        window.location.href = "nosso-espaco.html";
    });
}

/* ENTRADA */

const enterButton = document.getElementById("enterButton");

if (enterButton) {
    enterButton.addEventListener("click", function() {
        if (getCouple()) {
            window.location.href = "nosso-espaco.html";
        } else {
            alert("Este navegador ainda não possui um cantinho cadastrado.");
            window.location.href = "criar-casal.html";
        }
    });
}

/* PAINEL */

const coupleNames = document.getElementById("coupleNames");

if (coupleNames) {
    const couple = getCouple();

    if (!couple) {
        window.location.href = "criar-casal.html";
    } else {
        coupleNames.textContent = couple.nameOne + " & " + couple.nameTwo;

        const start = document.getElementById("relationshipStart");
        const counter = document.getElementById("relationshipCounter");

        if (start) {
            start.textContent = "Desde " + formatDate(couple.relationshipDate);
        }

        function updateCounter() {
            const [year, month, day] = couple.relationshipDate.split("-").map(Number);
            const beginning = new Date(year, month - 1, day);
            const today = new Date();

            let years = today.getFullYear() - beginning.getFullYear();
            let months = today.getMonth() - beginning.getMonth();
            let days = today.getDate() - beginning.getDate();

            if (days < 0) {
                months--;
                const previousMonth = new Date(
                    today.getFullYear(),
                    today.getMonth(),
                    0
                );
                days += previousMonth.getDate();
            }

            if (months < 0) {
                years--;
                months += 12;
            }

            if (counter) {
                counter.textContent =
                    years + " anos, " +
                    months + " meses e " +
                    days + " dias";
            }
        }

        updateCounter();
        setInterval(updateCounter, 60000);
    }
}

/* GALERIA */

const photoInput = document.getElementById("photoInput");
const addPhotosButton = document.getElementById("addPhotosButton");
const photoGallery = document.getElementById("photoGallery");

if (photoInput && addPhotosButton && photoGallery) {
    let photos = getData(STORAGE.photos, []);

    addPhotosButton.addEventListener("click", function() {
        photoInput.click();
    });

    function renderPhotos() {
        photoGallery.innerHTML = "";

        if (photos.length === 0) {
            const empty = document.createElement("div");
            empty.className = "empty-state";
            empty.textContent = "Suas fotografias aparecerão aqui. ♡";
            photoGallery.appendChild(empty);
            return;
        }

        photos.forEach(function(photo) {
            const item = document.createElement("article");
            item.className = "photo-item";

            const image = document.createElement("img");
            image.src = photo.image;
            image.alt = "Fotografia do casal";

            const remove = document.createElement("button");
            remove.className = "action-button";
            remove.textContent = "Excluir";

            remove.addEventListener("click", function() {
                const updated = photos.filter(p => p.id !== photo.id);

                if (setData(STORAGE.photos, updated)) {
                    photos = updated;
                    renderPhotos();
                }
            });

            item.appendChild(image);
            item.appendChild(remove);
            photoGallery.appendChild(item);
        });
    }

    function compressPhoto(file) {
        return new Promise(function(resolve, reject) {
            const reader = new FileReader();

            reader.onload = function() {
                const image = new Image();

                image.onload = function() {
                    const canvas = document.createElement("canvas");
                    const scale = Math.min(
                        1,
                        1000 / Math.max(image.width, image.height)
                    );

                    canvas.width = Math.round(image.width * scale);
                    canvas.height = Math.round(image.height * scale);

                    const context = canvas.getContext("2d");

                    context.drawImage(
                        image,
                        0,
                        0,
                        canvas.width,
                        canvas.height
                    );

                    resolve(canvas.toDataURL("image/jpeg", 0.7));
                };

                image.onerror = reject;
                image.src = reader.result;
            };

            reader.onerror = reject;
            reader.readAsDataURL(file);
        });
    }

    photoInput.addEventListener("change", async function() {
        const files = Array.from(photoInput.files);

        for (const file of files) {
            if (!file.type.startsWith("image/")) continue;

            try {
                const image = await compressPhoto(file);

                const updated = [
                    ...photos,
                    {
                        id: Date.now() + Math.random(),
                        image
                    }
                ];

                if (!setData(STORAGE.photos, updated)) break;

                photos = updated;
                renderPhotos();

            } catch {
                alert("Não foi possível carregar uma fotografia.");
            }
        }

        photoInput.value = "";
    });

    renderPhotos();
}

/* CARTINHAS */

const letterForm = document.getElementById("letterForm");
const lettersList = document.getElementById("lettersList");

if (letterForm && lettersList) {
    let letters = getData(STORAGE.letters, []);

    function renderLetters() {
        lettersList.innerHTML = "";

        if (letters.length === 0) {
            lettersList.innerHTML =
                '<div class="empty-state">Suas cartinhas aparecerão aqui. ♡</div>';
            return;
        }

        letters.forEach(function(letter) {
            const card = document.createElement("article");
            card.className = "saved-card";

            const title = document.createElement("h3");
            title.textContent = letter.title;

            const message = document.createElement("p");
            message.textContent = letter.message;

            const date = document.createElement("small");
            date.textContent = letter.date;

            const remove = document.createElement("button");
            remove.className = "action-button";
            remove.textContent = "Excluir";

            remove.addEventListener("click", function() {
                const updated = letters.filter(item => item.id !== letter.id);

                if (setData(STORAGE.letters, updated)) {
                    letters = updated;
                    renderLetters();
                }
            });

            card.append(title, message, date, remove);
            lettersList.appendChild(card);
        });
    }

    letterForm.addEventListener("submit", function(event) {
        event.preventDefault();

        const title = document.getElementById("letterTitle").value.trim();
        const message = document.getElementById("letterMessage").value.trim();

        if (!title || !message) return;

        const updated = [
            {
                id: Date.now(),
                title,
                message,
                date: new Date().toLocaleDateString("pt-BR")
            },
            ...letters
        ];

        if (setData(STORAGE.letters, updated)) {
            letters = updated;
            letterForm.reset();
            renderLetters();
        }
    });

    renderLetters();
}

/* DATAS ESPECIAIS */

const dateForm = document.getElementById("dateForm");
const datesList = document.getElementById("datesList");

if (dateForm && datesList) {
    let dates = getData(STORAGE.dates, []);

    function renderDates() {
        datesList.innerHTML = "";

        if (dates.length === 0) {
            datesList.innerHTML =
                '<div class="empty-state">Suas datas especiais aparecerão aqui. ♡</div>';
            return;
        }

        dates.forEach(function(item) {
            const card = document.createElement("article");
            card.className = "saved-card";

            const title = document.createElement("h3");
            title.textContent = item.title;

            const date = document.createElement("p");
            date.textContent = formatDate(item.date);

            const remove = document.createElement("button");
            remove.className = "action-button";
            remove.textContent = "Excluir";

            remove.addEventListener("click", function() {
                const updated = dates.filter(d => d.id !== item.id);

                if (setData(STORAGE.dates, updated)) {
                    dates = updated;
                    renderDates();
                }
            });

            card.append(title, date, remove);
            datesList.appendChild(card);
        });
    }

    dateForm.addEventListener("submit", function(event) {
        event.preventDefault();

        const title = document.getElementById("specialTitle").value.trim();
        const date = document.getElementById("specialDate").value;

        if (!title || !date) return;

        const updated = [
            ...dates,
            { id: Date.now(), title, date }
        ];

        if (setData(STORAGE.dates, updated)) {
            dates = updated;
            dateForm.reset();
            renderDates();
        }
    });

    renderDates();
}

/* MÚSICA */

const musicForm = document.getElementById("musicForm");
const musicDisplay = document.getElementById("musicDisplay");

if (musicForm && musicDisplay) {
    function renderMusic() {
        const music = getData(STORAGE.music, null);
        musicDisplay.innerHTML = "";

        if (!music) {
            musicDisplay.textContent = "Ainda não escolheram a música de vocês.";
            return;
        }

        const title = document.createElement("h3");
        title.textContent = music.title;

        const link = document.createElement("a");
        link.href = music.url;
        link.target = "_blank";
        link.rel = "noopener noreferrer";
        link.textContent = "Ouvir música ♡";

        musicDisplay.append(title, link);
    }

    musicForm.addEventListener("submit", function(event) {
        event.preventDefault();

        const title = document.getElementById("musicTitle").value.trim();
        const url = document.getElementById("musicUrl").value.trim();

        try {
            const parsed = new URL(url);

            if (!["https:", "http:"].includes(parsed.protocol)) {
                throw new Error("URL inválida");
            }

            if (setData(STORAGE.music, { title, url })) {
                renderMusic();
                musicForm.reset();
            }
        } catch {
            alert("Informe um endereço válido para a música.");
        }
    });

    renderMusic();
}

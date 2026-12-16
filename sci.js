document.addEventListener("DOMContentLoaded", () => {
    const audio = document.getElementById("audio-source");
    const playPauseBtn = document.getElementById("play-pause-btn");
    const prevBtn = document.getElementById("prev-btn");
    const nextBtn = document.getElementById("next-btn");
    const progressBar = document.getElementById("progress-bar");
    const currentTimeEl = document.getElementById("current-time");
    const durationEl = document.getElementById("duration");
    const trackTitleEl = document.getElementById("track-title");
    const trackArtistEl = document.getElementById("track-artist");
    const trackCoverEl = document.getElementById("track-cover-img");

    let activeAudio = audio;

    const playlist = [
        {
            src: "music/top-de-loutchina-decius.mp3",
            title: "Top de Loutchina",
            artist: "Loutchina Decius",
            cover: "images/loutchina.jpg"
        },
        {
            src: "music/mwen-kwe.mp3",
            title: "Mwen Kwe",
            artist: "Delly Benson",
            cover: "images/logo.png"
        }
    ];

    let currentIndex = 0;

    function sauvegarderEtat(player, title, artist, cover) {
        if (!player) return;
        const sourceEl = player.querySelector("source");
        const src = sourceEl ? sourceEl.getAttribute("src") : player.getAttribute("src");
        localStorage.setItem("sagePlayerState", JSON.stringify({
            src: src,
            title: title || (trackTitleEl ? trackTitleEl.textContent : ""),
            artist: artist || (trackArtistEl ? trackArtistEl.textContent : ""),
            cover: cover || (trackCoverEl ? trackCoverEl.getAttribute("src") : "images/logo.png"),
            currentTime: player.currentTime,
            isPlaying: !player.paused,
            index: currentIndex
        }));
    }

    function mettreAJourBarre(player, title, artist, cover) {
        if (trackTitleEl && title) trackTitleEl.textContent = title;
        if (trackArtistEl && artist) trackArtistEl.textContent = artist;
        if (trackCoverEl && cover) trackCoverEl.src = cover;
        if (playPauseBtn) {
            playPauseBtn.innerHTML = player.paused ? "▶" : "⏸";
        }
        if (player.duration && !isNaN(player.duration)) {
            if (progressBar) progressBar.value = (player.currentTime / player.duration) * 100;
            if (currentTimeEl) currentTimeEl.textContent = formatTime(player.currentTime);
            if (durationEl) durationEl.textContent = formatTime(player.duration);
        }
        sauvegarderEtat(player, title, artist, cover);
    }

    // 1. Relier TOUS les lecteurs <audio controls> des cartes à la barre du bas
    document.querySelectorAll(".card-audio").forEach(cardAudio => {
        cardAudio.addEventListener("play", () => {
            if (audio && !audio.paused) audio.pause();
            document.querySelectorAll(".card-audio").forEach(other => {
                if (other !== cardAudio && !other.paused) other.pause();
            });

            activeAudio = cardAudio;
            const title = cardAudio.getAttribute("data-title");
            const artist = cardAudio.getAttribute("data-artist");
            const cover = cardAudio.getAttribute("data-cover");
            mettreAJourBarre(cardAudio, title, artist, cover);
        });

        cardAudio.addEventListener("pause", () => {
            if (activeAudio === cardAudio && playPauseBtn) {
                playPauseBtn.innerHTML = "▶";
                sauvegarderEtat(cardAudio);
            }
        });

        cardAudio.addEventListener("timeupdate", () => {
            if (activeAudio === cardAudio) {
                mettreAJourBarre(cardAudio);
            }
        });
    });

    // 2. Gérer le lecteur principal de la barre du bas (#audio-source)
    function chargerDansBarre(src, title, artist, cover, autoPlay = true) {
        if (!audio) return;
        document.querySelectorAll(".card-audio").forEach(c => c.pause());
        activeAudio = audio;
        audio.src = src;
        if (trackTitleEl) trackTitleEl.textContent = title || "Titre inconnu";
        if (trackArtistEl) trackArtistEl.textContent = artist || "Artiste inconnu";
        if (trackCoverEl) trackCoverEl.src = cover || "images/logo.png";

        if (autoPlay) {
            audio.play().catch(() => {});
        }
        sauvegarderEtat(audio, title, artist, cover);
    }

    if (audio) {
        audio.addEventListener("play", () => {
            activeAudio = audio;
            if (playPauseBtn) playPauseBtn.innerHTML = "⏸";
            sauvegarderEtat(audio);
        });

        audio.addEventListener("pause", () => {
            if (activeAudio === audio && playPauseBtn) {
                playPauseBtn.innerHTML = "▶";
                sauvegarderEtat(audio);
            }
        });

        audio.addEventListener("timeupdate", () => {
            if (activeAudio === audio) {
                mettreAJourBarre(audio);
            }
        });

        audio.addEventListener("ended", () => {
            currentIndex = (currentIndex + 1) % playlist.length;
            const track = playlist[currentIndex];
            chargerDansBarre(track.src, track.title, track.artist, track.cover, true);
        });
    }

    // 3. Bouton Lecture / Pause central de la barre du bas
    if (playPauseBtn) {
        playPauseBtn.addEventListener("click", () => {
            if (!activeAudio) return;
            if (activeAudio.paused) {
                activeAudio.play();
            } else {
                activeAudio.pause();
            }
        });
    }

    // 4. Barre de progression du bas
    if (progressBar) {
        progressBar.addEventListener("input", () => {
            if (activeAudio && activeAudio.duration && !isNaN(activeAudio.duration)) {
                activeAudio.currentTime = (progressBar.value / 100) * activeAudio.duration;
                sauvegarderEtat(activeAudio);
            }
        });
    }

    // 5. Boutons Suivant / Précédent
    if (nextBtn) {
        nextBtn.addEventListener("click", () => {
            currentIndex = (currentIndex + 1) % playlist.length;
            const track = playlist[currentIndex];
            chargerDansBarre(track.src, track.title, track.artist, track.cover, true);
        });
    }

    if (prevBtn) {
        prevBtn.addEventListener("click", () => {
            currentIndex = (currentIndex - 1 + playlist.length) % playlist.length;
            const track = playlist[currentIndex];
            chargerDansBarre(track.src, track.title, track.artist, track.cover, true);
        });
    }

    // 6. Cartes cliquables (ex: sur index.html)
    document.addEventListener("click", (e) => {
        const btn = e.target.closest(".play-track-btn");
        if (btn) {
            const src = btn.getAttribute("data-src");
            const title = btn.getAttribute("data-title");
            const artist = btn.getAttribute("data-artist");
            const cover = btn.getAttribute("data-cover");
            chargerDansBarre(src, title, artist, cover, true);
        }
    });

    // 7. Reprendre la musique automatiquement quand on change de page
    const savedState = JSON.parse(localStorage.getItem("sagePlayerState"));
    if (savedState && savedState.src) {
        currentIndex = savedState.index || 0;
        chargerDansBarre(savedState.src, savedState.title, savedState.artist, savedState.cover, false);
        audio.currentTime = savedState.currentTime || 0;
        if (savedState.isPlaying) {
            audio.play().catch(() => {});
        }
    }

        // 8. RECHERCHE EN TEMPS RÉEL (Fonctionne sur index.html ET ecouter.html)
    const searchForm = document.getElementById("search-form");
    const searchInput = document.getElementById("search-input");
    const noResultsMsg = document.getElementById("no-results");
    const catalogueSection = document.getElementById("catalogue-results-section");
    const catalogueContainer = document.getElementById("catalogue-results-container");

    function filtrerContenu(scrollToSection = false) {
        if (!searchInput) return;
        const terme = searchInput.value.toLowerCase().trim();
        let totalVisible = 0;

        // 1. Filtrer toutes les cartes présentes sur la page actuelle (index.html ou ecouter.html)
        const toutesLesCartes = document.querySelectorAll(".music-card, .artiste-card, .subpage-container .card-info");
        toutesLesCartes.forEach(card => {
            // Ignorer les cartes générées dynamiquement dans le conteneur de résultats
            if (catalogueContainer && catalogueContainer.contains(card)) return;

            const texte = card.textContent.toLowerCase();
            if (texte.includes(terme)) {
                card.style.display = "";
                totalVisible++;
            } else {
                card.style.display = "none";
            }
        });

        // 2. Si on est sur index.html, chercher aussi dans le catalogue global
        if (catalogueSection && catalogueContainer) {
            catalogueContainer.innerHTML = "";
            if (terme !== "") {
                const trouves = catalogueComplet.filter(item =>
                    item.title.toLowerCase().includes(terme) ||
                    item.artist.toLowerCase().includes(terme)
                );

                if (trouves.length > 0) {
                    catalogueSection.style.display = "block";
                    trouves.forEach(track => {
                        totalVisible++;
                        const card = document.createElement("div");
                        card.className = "music-card play-track-btn";
                        card.style.cursor = "pointer";
                        card.setAttribute("data-src", track.src);
                        card.setAttribute("data-title", track.title);
                        card.setAttribute("data-artist", track.artist);
                        card.setAttribute("data-cover", track.cover);

                        const box = document.createElement("div");
                        box.className = "card-box";
                        const img = document.createElement("img");
                        img.src = track.cover;
                        img.alt = track.title;
                        box.appendChild(img);

                        const h3 = document.createElement("h3");
                        h3.textContent = track.title;
                        const p = document.createElement("p");
                        p.textContent = track.artist;

                        card.appendChild(box);
                        card.appendChild(h3);
                        card.appendChild(p);
                        catalogueContainer.appendChild(card);
                    });
                } else {
                    catalogueSection.style.display = "none";
                }
            } else {
                catalogueSection.style.display = "none";
            }
        }

        // 3. Message si aucun résultat n'est trouvé
        if (noResultsMsg) {
            noResultsMsg.style.display = (terme !== "" && totalVisible === 0) ? "block" : "none";
        }

        if (scrollToSection && terme !== "") {
            const cible = (catalogueSection && catalogueSection.style.display === "block")
                ? catalogueSection
                : document.querySelector(".content-grid, .subpage-container");
            if (cible) cible.scrollIntoView({ behavior: "smooth" });
        }
    }

    if (searchInput) {
        searchInput.addEventListener("input", () => filtrerContenu(false));
    }

    if (searchForm) {
        searchForm.addEventListener("submit", (e) => {
            e.preventDefault();
            filtrerContenu(true);
        });
    }


    function formatTime(seconds) {
        const hrs = Math.floor(seconds / 3600);
        const min = Math.floor((seconds % 3600) / 60);
        const sec = Math.floor(seconds % 60);
        if (hrs > 0) {
            return `${hrs < 10 ? "0" : ""}${hrs}:${min < 10 ? "0" : ""}${min}:${sec < 10 ? "0" : ""}${sec}`;
        }
        return `${min < 10 ? "0" : ""}${min}:${sec < 10 ? "0" : ""}${sec}`;
    }
});

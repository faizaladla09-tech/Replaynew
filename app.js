const storage = {
  accessToken: "replayhub_access_token",
  adminToken: "replayhub_admin_token",
};

const page = document.body.dataset.page;

function qs(selector) {
  return document.querySelector(selector);
}

function createMessage(element, text, type = "") {
  if (!element) return;
  element.className = `message${type ? ` ${type}` : ""}`;
  element.textContent = text;
}

function getStoredToken() {
  return localStorage.getItem(storage.accessToken) || "";
}

function setStoredToken(token) {
  localStorage.setItem(storage.accessToken, token);
}

function getAdminToken() {
  return localStorage.getItem(storage.adminToken) || "";
}

function setAdminToken(token) {
  localStorage.setItem(storage.adminToken, token);
}

function parseSources(text) {
  return text
    .split("\n")
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const [label, src] = line.split("|");
      return {
        label: (label || "").trim(),
        src: (src || "").trim(),
      };
    })
    .filter((item) => item.label && item.src);
}

function stringifySources(sources = []) {
  return sources.map((item) => `${item.label}|${item.src}`).join("\n");
}

async function api(url, options = {}) {
  const response = await fetch(url, {
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
    ...options,
  });

  const data = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new Error(data.error || "Terjadi kesalahan.");
  }
  return data;
}

function formatDate(dateText) {
  return new Date(dateText).toLocaleString("id-ID", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

async function initCatalogPage() {
  const tokenInput = qs("#catalogToken");
  const saveButton = qs("#saveTokenButton");
  const message = qs("#catalogMessage");
  const list = qs("#catalogList");

  tokenInput.value = getStoredToken();
  createMessage(
    message,
    tokenInput.value
      ? `Token aktif tersimpan: ${tokenInput.value}`
      : "Belum ada token disimpan."
  );

  saveButton.addEventListener("click", () => {
    const token = tokenInput.value.trim();
    setStoredToken(token);
    createMessage(
      message,
      token ? `Token tersimpan: ${token}` : "Token dikosongkan.",
      token ? "success" : ""
    );
    renderCatalogLinks(token);
  });

  async function renderCatalogLinks(tokenValue = getStoredToken()) {
    try {
      const replays = await api("/api/replays");
      list.innerHTML = replays
        .map(
          (item) => `
            <article class="card replay-card">
              <img src="${item.poster}" alt="${item.title}" />
              <div class="replay-card-body">
                <div class="meta-row">
                  <span>${item.category}</span>
                  <span>•</span>
                  <span>${item.duration}</span>
                </div>
                <h3>${item.title}</h3>
                <p>${item.description}</p>
                <div class="meta-row">
                  <span>Resolusi: ${item.resolutions.join(", ") || "-"}</span>
                </div>
                <div class="actions" style="margin-top:14px;">
                  <a class="button primary" href="/watch/${item.slug}?token=${encodeURIComponent(tokenValue)}">Tonton Replay</a>
                </div>
              </div>
            </article>
          `
        )
        .join("");
    } catch (error) {
      createMessage(message, error.message, "error");
    }
  }

  renderCatalogLinks();
}

async function initWatchPage() {
  const watchTitle = qs("#watchTitle");
  const watchDescription = qs("#watchDescription");
  const watchMessage = qs("#watchMessage");
  const accessBadge = qs("#accessBadge");
  const resolutionChips = qs("#resolutionChips");
  const video = qs("#videoPlayer");
  const tokenInput = qs("#watchTokenInput");
  const reloadButton = qs("#reloadWatchButton");

  const slug = window.location.pathname.split("/").pop();
  const params = new URLSearchParams(window.location.search);
  const initialToken = params.get("token") || getStoredToken();
  tokenInput.value = initialToken;

  function setSourceList(sources) {
    resolutionChips.innerHTML = "";

    const applySource = (source) => {
      const currentTime = video.currentTime || 0;
      const paused = video.paused;
      video.src = source.src;
      video.load();
      video.currentTime = currentTime;
      if (!paused) {
        video.play().catch(() => {});
      }
      [...resolutionChips.querySelectorAll(".chip")].forEach((chip) => {
        chip.classList.toggle("active", chip.dataset.src === source.src);
      });
    };

    sources.forEach((source, index) => {
      const button = document.createElement("button");
      button.className = `chip${index === 0 ? " active" : ""}`;
      button.dataset.src = source.src;
      button.textContent = source.label;
      button.addEventListener("click", () => applySource(source));
      resolutionChips.appendChild(button);
    });

    if (sources[0]) {
      video.src = sources[0].src;
      video.poster = "";
    }
  }

  async function loadReplay() {
    const token = tokenInput.value.trim();
    setStoredToken(token);

    if (!token) {
      createMessage(watchMessage, "Token wajib diisi untuk menonton replay.", "error");
      return;
    }

    try {
      const replay = await api(`/api/watch/${slug}?token=${encodeURIComponent(token)}`);
      watchTitle.textContent = replay.title;
      watchDescription.textContent = replay.description;
      accessBadge.textContent = `Akses: ${replay.accessType} sampai ${formatDate(replay.accessExpiresAt)}`;
      video.poster = replay.poster || "";
      setSourceList(replay.sources || []);
      createMessage(
        watchMessage,
        "Replay berhasil dibuka. Player HTML5 aktif tanpa logo YouTube dan resolusi bisa dipilih.",
        "success"
      );
    } catch (error) {
      watchTitle.textContent = "Replay tidak bisa dibuka";
      watchDescription.textContent = "Periksa token Anda lalu muat ulang.";
      accessBadge.textContent = "Akses: ditolak";
      resolutionChips.innerHTML = "";
      video.removeAttribute("src");
      video.load();
      createMessage(watchMessage, error.message, "error");
    }
  }

  reloadButton.addEventListener("click", loadReplay);
  loadReplay();
}

async function initAdminPage() {
  const loginButton = qs("#adminLoginButton");
  const message = qs("#adminMessage");

  const replayFields = {
    id: qs("#replayId"),
    title: qs("#replayTitle"),
    slug: qs("#replaySlug"),
    category: qs("#replayCategory"),
    duration: qs("#replayDuration"),
    poster: qs("#replayPoster"),
    description: qs("#replayDescription"),
    sources: qs("#replaySources"),
    featured: qs("#replayFeatured"),
    published: qs("#replayPublished"),
  };

  const adminReplayList = qs("#adminReplayList");
  const adminTokenList = qs("#adminTokenList");
  const tokenReplayId = qs("#tokenReplayId");

  function authHeaders() {
    return {
      Authorization: `Bearer ${getAdminToken()}`,
    };
  }

  function resetForm() {
    replayFields.id.value = "";
    replayFields.title.value = "";
    replayFields.slug.value = "";
    replayFields.category.value = "";
    replayFields.duration.value = "";
    replayFields.poster.value = "";
    replayFields.description.value = "";
    replayFields.sources.value = "";
    replayFields.featured.value = "false";
    replayFields.published.value = "true";
  }

  function fillStats(stats) {
    const statRoot = qs("#adminStats");
    statRoot.innerHTML = `
      <div class="stat"><strong>${stats.totalReplays}</strong>Total replay</div>
      <div class="stat"><strong>${stats.publishedReplays}</strong>Replay publish</div>
      <div class="stat"><strong>${stats.activeTokens}</strong>Token aktif</div>
      <div class="stat"><strong>${stats.activeMemberships}</strong>Membership aktif</div>
    `;
  }

  function renderReplayOptions(replays) {
    tokenReplayId.innerHTML = replays
      .map((item) => `<option value="${item.id}">${item.title}</option>`)
      .join("");
  }

  function renderReplayList(replays) {
    adminReplayList.innerHTML = replays
      .map(
        (item) => `
          <div class="list-item">
            <div class="meta-row">
              <span>${item.category}</span>
              <span>•</span>
              <span>${item.duration}</span>
              <span>•</span>
              <span>${item.published ? "Published" : "Draft"}</span>
            </div>
            <h3>${item.title}</h3>
            <p>${item.description || "Tanpa deskripsi"}</p>
            <div class="actions">
              <button class="edit-replay" data-id="${item.id}">Edit</button>
              <button class="delete-replay danger" data-id="${item.id}">Hapus</button>
            </div>
          </div>
        `
      )
      .join("");

    adminReplayList.querySelectorAll(".edit-replay").forEach((button) => {
      button.addEventListener("click", async () => {
        const data = await getDashboard();
        const replay = data.replays.find((item) => item.id === button.dataset.id);
        if (!replay) return;
        replayFields.id.value = replay.id;
        replayFields.title.value = replay.title;
        replayFields.slug.value = replay.slug;
        replayFields.category.value = replay.category;
        replayFields.duration.value = replay.duration;
        replayFields.poster.value = replay.poster;
        replayFields.description.value = replay.description;
        replayFields.sources.value = stringifySources(replay.sources);
        replayFields.featured.value = String(replay.featured);
        replayFields.published.value = String(replay.published);
        createMessage(message, `Mode edit aktif untuk replay: ${replay.title}`, "success");
        window.scrollTo({ top: 0, behavior: "smooth" });
      });
    });

    adminReplayList.querySelectorAll(".delete-replay").forEach((button) => {
      button.addEventListener("click", async () => {
        try {
          await api(`/api/admin/replays/${button.dataset.id}`, {
            method: "DELETE",
            headers: authHeaders(),
          });
          createMessage(message, "Replay berhasil dihapus.", "success");
          await refreshDashboard();
        } catch (error) {
          createMessage(message, error.message, "error");
        }
      });
    });
  }

  function renderTokenList(tokens) {
    adminTokenList.innerHTML = tokens
      .map(
        (item) => `
          <div class="list-item">
            <div class="meta-row">
              <span>${item.type}</span>
              <span>•</span>
              <span>${item.issuedTo}</span>
            </div>
            <h3>${item.token}</h3>
            <p>Berlaku sampai ${formatDate(item.expiresAt)}</p>
          </div>
        `
      )
      .join("");
  }

  async function getDashboard() {
    return api("/api/admin/dashboard", {
      headers: authHeaders(),
    });
  }

  async function refreshDashboard() {
    const data = await getDashboard();
    fillStats(data.stats);
    renderReplayOptions(data.replays);
    renderReplayList(data.replays);
    renderTokenList(data.tokens);
    return data;
  }

  loginButton.addEventListener("click", async () => {
    try {
      const response = await api("/api/admin/login", {
        method: "POST",
        body: JSON.stringify({
          username: qs("#adminUsername").value.trim(),
          password: qs("#adminPassword").value.trim(),
        }),
      });
      setAdminToken(response.token);
      createMessage(message, `Login berhasil. Halo ${response.admin.name}.`, "success");
      await refreshDashboard();
    } catch (error) {
      createMessage(message, error.message, "error");
    }
  });

  qs("#saveReplayButton").addEventListener("click", async () => {
    const payload = {
      title: replayFields.title.value.trim(),
      slug: replayFields.slug.value.trim(),
      category: replayFields.category.value.trim(),
      duration: replayFields.duration.value.trim(),
      poster: replayFields.poster.value.trim(),
      description: replayFields.description.value.trim(),
      sources: parseSources(replayFields.sources.value),
      featured: replayFields.featured.value === "true",
      published: replayFields.published.value === "true",
    };

    try {
      const id = replayFields.id.value.trim();
      await api(id ? `/api/admin/replays/${id}` : "/api/admin/replays", {
        method: id ? "PUT" : "POST",
        headers: authHeaders(),
        body: JSON.stringify(payload),
      });
      createMessage(
        message,
        id ? "Replay berhasil diperbarui." : "Replay baru berhasil dibuat.",
        "success"
      );
      resetForm();
      await refreshDashboard();
    } catch (error) {
      createMessage(message, error.message, "error");
    }
  });

  qs("#resetReplayButton").addEventListener("click", resetForm);

  qs("#createMemberButton").addEventListener("click", async () => {
    try {
      const result = await api("/api/admin/tokens", {
        method: "POST",
        headers: authHeaders(),
        body: JSON.stringify({
          type: "membership",
          daysValid: 30,
          issuedTo: qs("#memberIssuedTo").value.trim() || "Customer Membership",
          token: qs("#memberCustomToken").value.trim(),
        }),
      });
      createMessage(message, `Membership 30 hari dibuat: ${result.token}`, "success");
      await refreshDashboard();
    } catch (error) {
      createMessage(message, error.message, "error");
    }
  });

  qs("#createReplayTokenButton").addEventListener("click", async () => {
    try {
      const result = await api("/api/admin/tokens", {
        method: "POST",
        headers: authHeaders(),
        body: JSON.stringify({
          type: "replay",
          replayId: tokenReplayId.value,
          issuedTo: qs("#tokenIssuedTo").value.trim() || "Customer Replay",
          daysValid: Number(qs("#tokenDaysValid").value || 7),
        }),
      });
      createMessage(message, `Token replay dibuat: ${result.token}`, "success");
      await refreshDashboard();
    } catch (error) {
      createMessage(message, error.message, "error");
    }
  });

  if (getAdminToken()) {
    try {
      await refreshDashboard();
      createMessage(message, "Sesi admin aktif. Dashboard dimuat ulang.", "success");
    } catch (_error) {
      createMessage(message, "Sesi admin lama tidak valid. Silakan login ulang.");
      localStorage.removeItem(storage.adminToken);
    }
  }
}

if (page === "catalog") {
  initCatalogPage();
}

if (page === "watch") {
  initWatchPage();
}

if (page === "admin") {
  initAdminPage();
}

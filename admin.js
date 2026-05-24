const defaults = {
  ownerRepo: "gabanna81/broken-sound-site",
  branch: "main",
  path: "content.json"
};

const editor = document.querySelector("#editor");
const statusEl = document.querySelector("#status");
const tokenInput = document.querySelector("#token");
const repoInput = document.querySelector("#repo");
const branchInput = document.querySelector("#branch");
const loadBtn = document.querySelector("#loadBtn");
const saveBtn = document.querySelector("#saveBtn");

let state = null;
let currentSha = null;

tokenInput.value = localStorage.getItem("brokenSoundGithubToken") || "";
repoInput.value = localStorage.getItem("brokenSoundRepo") || defaults.ownerRepo;
branchInput.value = localStorage.getItem("brokenSoundBranch") || defaults.branch;

const setStatus = (message, isError = false) => {
  statusEl.textContent = message;
  statusEl.style.color = isError ? "#ffb3aa" : "";
};

const clone = (value) => JSON.parse(JSON.stringify(value));

const getConfig = () => {
  const [owner, repo] = repoInput.value.trim().split("/");
  return {
    owner,
    repo,
    branch: branchInput.value.trim() || defaults.branch,
    token: tokenInput.value.trim()
  };
};

const apiUrl = ({ owner, repo }, path = defaults.path) =>
  `https://api.github.com/repos/${owner}/${repo}/contents/${path}`;

const encodeBase64 = (text) =>
  btoa(String.fromCharCode(...new TextEncoder().encode(text)));

const decodeBase64 = (text) => {
  const binary = atob(text.replace(/\n/g, ""));
  const bytes = Uint8Array.from(binary, (char) => char.charCodeAt(0));
  return new TextDecoder().decode(bytes);
};

const githubRequest = async (url, options = {}) => {
  const { token } = getConfig();
  if (!token) {
    throw new Error("Нужен GitHub token.");
  }

  const response = await fetch(url, {
    ...options,
    headers: {
      Accept: "application/vnd.github+json",
      Authorization: `Bearer ${token}`,
      "X-GitHub-Api-Version": "2022-11-28",
      ...(options.headers || {})
    }
  });

  if (!response.ok) {
    const details = await response.json().catch(() => ({}));
    throw new Error(details.message || `GitHub API: ${response.status}`);
  }

  return response.json();
};

const loadContent = async () => {
  const config = getConfig();
  localStorage.setItem("brokenSoundGithubToken", config.token);
  localStorage.setItem("brokenSoundRepo", repoInput.value.trim());
  localStorage.setItem("brokenSoundBranch", config.branch);

  setStatus("Загружаю content.json...");
  const url = `${apiUrl(config)}?ref=${encodeURIComponent(config.branch)}`;
  const data = await githubRequest(url);
  currentSha = data.sha;
  state = JSON.parse(decodeBase64(data.content));
  renderEditor();
  setStatus("Данные загружены.");
};

const saveContent = async () => {
  const config = getConfig();
  collectEditor();
  localStorage.setItem("brokenSoundGithubToken", config.token);
  localStorage.setItem("brokenSoundRepo", repoInput.value.trim());
  localStorage.setItem("brokenSoundBranch", config.branch);

  setStatus("Сохраняю на GitHub...");
  const body = {
    message: "Update site content from admin",
    content: encodeBase64(`${JSON.stringify(state, null, 2)}\n`),
    branch: config.branch,
    sha: currentSha
  };
  const data = await githubRequest(apiUrl(config), {
    method: "PUT",
    body: JSON.stringify(body)
  });
  currentSha = data.content.sha;
  setStatus("Готово. GitHub Pages обновится через минуту.");
};

const makeInput = (label, value, onInput, wide = false) => {
  const field = document.createElement("label");
  field.className = `field${wide ? " wide" : ""}`;
  const span = document.createElement("span");
  span.textContent = label;
  const input = document.createElement("input");
  input.value = value || "";
  input.addEventListener("input", () => onInput(input.value));
  field.append(span, input);
  return field;
};

const makeTextarea = (label, value, onInput) => {
  const field = document.createElement("label");
  field.className = "field wide";
  const span = document.createElement("span");
  span.textContent = label;
  const input = document.createElement("textarea");
  input.value = value || "";
  input.addEventListener("input", () => onInput(input.value));
  field.append(span, input);
  return field;
};

const makeGroup = (title, children, action) => {
  const section = document.createElement("section");
  section.className = "group";
  const head = document.createElement("div");
  head.className = "group-head";
  const h2 = document.createElement("h2");
  h2.textContent = title;
  head.append(h2);
  if (action) head.append(action);
  section.append(head, ...children);
  return section;
};

const makeAddButton = (label, onClick) => {
  const button = document.createElement("button");
  button.type = "button";
  button.textContent = label;
  button.addEventListener("click", onClick);
  return button;
};

const makeRemoveButton = (onClick) => {
  const button = document.createElement("button");
  button.type = "button";
  button.className = "danger";
  button.textContent = "Удалить";
  button.addEventListener("click", onClick);
  return button;
};

const makeFields = (fields) => {
  const wrap = document.createElement("div");
  wrap.className = "fields";
  wrap.append(...fields);
  return wrap;
};

const renderList = (title, items, addItem, renderItem) => {
  const list = document.createElement("div");
  list.className = "list";
  items.forEach((item, index) => {
    const card = document.createElement("article");
    card.className = "item";
    const head = document.createElement("div");
    head.className = "item-head";
    const h3 = document.createElement("h3");
    h3.textContent = item.name || item.title || item.label || `Пункт ${index + 1}`;
    head.append(h3, makeRemoveButton(() => {
      items.splice(index, 1);
      renderEditor();
    }));
    card.append(head, renderItem(item));
    list.append(card);
  });
  return makeGroup(title, [list], makeAddButton("Добавить", () => {
    items.push(addItem());
    renderEditor();
  }));
};

const renderEditor = () => {
  editor.innerHTML = "";

  editor.append(
    makeGroup("Основные ссылки", [
      makeFields([
        makeInput("Title браузера", state.site.title, (value) => state.site.title = value, true),
        makeTextarea("Description", state.site.description, (value) => state.site.description = value),
        makeInput("VK группы", state.site.vkUrl, (value) => state.site.vkUrl = value, true),
        makeInput("Заказать выступление", state.site.bookingUrl, (value) => state.site.bookingUrl = value, true),
        makeInput("Ссылка на фестиваль", state.site.festivalUrl, (value) => state.site.festivalUrl = value, true)
      ])
    ]),
    makeGroup("Главный экран", [
      makeFields([
        makeInput("Надзаголовок", state.hero.eyebrow, (value) => state.hero.eyebrow = value),
        makeInput("Название", state.hero.title, (value) => state.hero.title = value),
        makeInput("Кнопка VK", state.hero.primaryLabel, (value) => state.hero.primaryLabel = value),
        makeInput("Статус", state.hero.statusText, (value) => state.hero.statusText = value),
        makeTextarea("Текст", state.hero.copy, (value) => state.hero.copy = value)
      ])
    ]),
    makeGroup("О группе", [
      makeFields([
        makeInput("Метка", state.intro.kicker, (value) => state.intro.kicker = value),
        makeInput("Заголовок", state.intro.title, (value) => state.intro.title = value, true),
        makeTextarea("Описание", state.intro.copy, (value) => state.intro.copy = value)
      ])
    ]),
    renderList("Состав", state.members, () => ({
      role: "Роль",
      name: "Имя",
      url: "",
      description: ""
    }), (item) => makeFields([
      makeInput("Роль", item.role, (value) => item.role = value),
      makeInput("Имя", item.name, (value) => item.name = value),
      makeInput("VK ссылка", item.url, (value) => item.url = value, true),
      makeTextarea("Описание", item.description, (value) => item.description = value)
    ])),
    renderList("Песни", state.songs, () => ({
      className: "road",
      name: "Песня",
      title: "Заголовок",
      description: "",
      quote: ""
    }), (item) => makeFields([
      makeInput("Название песни", item.name, (value) => item.name = value),
      makeInput("Заголовок", item.title, (value) => item.title = value),
      makeInput("CSS класс", item.className, (value) => item.className = value),
      makeInput("Цитата", item.quote, (value) => item.quote = value, true),
      makeTextarea("Описание", item.description, (value) => item.description = value)
    ])),
    renderList("Афиша", state.shows, () => ({
      date: "2026-01-01",
      label: "дата",
      title: "Новое событие",
      description: "",
      url: "",
      linkLabel: "Подробнее",
      className: ""
    }), (item) => makeFields([
      makeInput("Дата для сайта", item.label, (value) => item.label = value),
      makeInput("Дата YYYY-MM-DD", item.date, (value) => item.date = value),
      makeInput("Название", item.title, (value) => item.title = value),
      makeInput("Кнопка", item.linkLabel, (value) => item.linkLabel = value),
      makeInput("Ссылка", item.url, (value) => item.url = value, true),
      makeInput("CSS класс", item.className, (value) => item.className = value),
      makeTextarea("Описание", item.description, (value) => item.description = value)
    ])),
    renderList("Видео", state.videos, () => ({
      tag: "Video",
      title: "Новое видео",
      description: "",
      poster: "assets/gallery-09.jpg",
      src: ""
    }), (item) => makeFields([
      makeInput("Метка", item.tag, (value) => item.tag = value),
      makeInput("Название", item.title, (value) => item.title = value),
      makeInput("Постер", item.poster, (value) => item.poster = value, true),
      makeInput("MP4 файл или пусто", item.src, (value) => item.src = value, true),
      makeTextarea("Описание", item.description, (value) => item.description = value)
    ])),
    renderList("Карточки музыки", state.releaseCards, () => ({
      tag: "Info",
      title: "Новая карточка",
      description: "",
      linkLabel: "Подробнее",
      url: "#music"
    }), (item) => makeFields([
      makeInput("Метка", item.tag, (value) => item.tag = value),
      makeInput("Название", item.title, (value) => item.title = value),
      makeInput("Кнопка", item.linkLabel, (value) => item.linkLabel = value),
      makeInput("Ссылка", item.url, (value) => item.url = value, true),
      makeTextarea("Описание", item.description, (value) => item.description = value)
    ])),
    makeGroup("Сет-лист", [
      makeTextarea("Песни, каждая с новой строки", state.setlist.join("\n"), (value) => {
        state.setlist = value.split("\n").map((line) => line.trim()).filter(Boolean);
      })
    ]),
    makeGroup("Контакты", [
      makeFields([
        makeInput("Метка", state.contact.kicker, (value) => state.contact.kicker = value),
        makeInput("Заголовок", state.contact.title, (value) => state.contact.title = value, true),
        makeInput("Кнопка", state.contact.buttonLabel, (value) => state.contact.buttonLabel = value),
        makeInput("Ссылка", state.contact.url, (value) => state.contact.url = value, true),
        makeTextarea("Текст", state.contact.copy, (value) => state.contact.copy = value)
      ])
    ])
  );
};

const collectEditor = () => {
  if (!state) throw new Error("Сначала загрузи данные.");
};

loadBtn.addEventListener("click", () => loadContent().catch((error) => setStatus(error.message, true)));
saveBtn.addEventListener("click", () => saveContent().catch((error) => setStatus(error.message, true)));

fetch("content.json", { cache: "no-store" })
  .then((response) => response.json())
  .then((data) => {
    state = clone(data);
    renderEditor();
    setStatus("Локальные данные открыты. Для сохранения нужен GitHub token.");
  })
  .catch(() => setStatus("Нажми «Загрузить данные», когда будет готов GitHub token."));

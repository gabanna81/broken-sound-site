const header = document.querySelector(".site-header");

const updateHeader = () => {
  header.classList.toggle("is-scrolled", window.scrollY > 20);
};

window.addEventListener("scroll", updateHeader, { passive: true });
updateHeader();

const setText = (selector, value) => {
  const node = document.querySelector(selector);
  if (node && value !== undefined) node.textContent = value;
};

const setHref = (selector, value) => {
  const node = document.querySelector(selector);
  if (node && value) node.href = value;
};

const linkOrText = (name, url) => {
  if (!url) return document.createTextNode(name);
  const link = document.createElement("a");
  link.href = url;
  link.target = "_blank";
  link.rel = "noreferrer";
  link.textContent = name;
  return link;
};

const renderMembers = (members = []) => {
  const grid = document.querySelector(".lineup-grid");
  if (!grid) return;
  grid.replaceChildren(...members.map((member) => {
    const card = document.createElement("article");
    card.className = "member-card";
    const role = document.createElement("span");
    role.textContent = member.role;
    const title = document.createElement("h3");
    title.append(linkOrText(member.name, member.url));
    const description = document.createElement("p");
    description.textContent = member.description;
    card.append(role, title, description);
    return card;
  }));
};

const renderSongs = (songs = []) => {
  const grid = document.querySelector(".song-grid");
  if (!grid) return;
  grid.replaceChildren(...songs.map((song) => {
    const card = document.createElement("article");
    card.className = `song-card ${song.className || ""}`.trim();
    const name = document.createElement("span");
    name.textContent = song.name;
    const title = document.createElement("h3");
    title.textContent = song.title;
    const description = document.createElement("p");
    description.textContent = song.description;
    const quote = document.createElement("blockquote");
    quote.textContent = song.quote ? `“${song.quote}”` : "";
    card.append(name, title, description, quote);
    return card;
  }));
};

const renderVideos = (videos = []) => {
  const showcase = document.querySelector(".video-showcase");
  if (!showcase) return;
  showcase.replaceChildren(...videos.map((video) => {
    const article = document.createElement("article");
    article.className = "video-feature";

    const frame = document.createElement("div");
    frame.className = video.src ? "video-frame" : "video-frame video-poster";
    if (video.src) {
      const player = document.createElement("video");
      player.controls = true;
      player.preload = "metadata";
      if (video.poster) player.poster = video.poster;
      const source = document.createElement("source");
      source.src = video.src;
      source.type = "video/mp4";
      player.append(source, "Ваш браузер не поддерживает встроенное видео.");
      frame.append(player);
    } else {
      const image = document.createElement("img");
      image.src = video.poster || "assets/gallery-04.jpg";
      image.alt = video.title || "Broken Sound";
      frame.append(image);
    }

    const copy = document.createElement("div");
    copy.className = "video-copy";
    const tag = document.createElement("span");
    tag.className = "release-tag";
    tag.textContent = video.tag;
    const title = document.createElement("h3");
    title.textContent = video.title;
    const description = document.createElement("p");
    description.textContent = video.description;
    copy.append(tag, title, description);
    article.append(frame, copy);
    return article;
  }));
};

const renderReleases = (cards = [], setlist = []) => {
  const grid = document.querySelector(".release-grid");
  if (!grid) return;

  const releaseCards = cards.map((item) => {
    const card = document.createElement("article");
    card.className = "release-card";
    const tag = document.createElement("span");
    tag.className = "release-tag";
    tag.textContent = item.tag;
    const title = document.createElement("h3");
    title.textContent = item.title;
    const description = document.createElement("p");
    description.textContent = item.description;
    const link = document.createElement("a");
    link.href = item.url || "#";
    link.textContent = item.linkLabel || "Подробнее";
    if (item.url && item.url.startsWith("http")) {
      link.target = "_blank";
      link.rel = "noreferrer";
    }
    card.append(tag, title, description, link);
    return card;
  });

  const setlistCard = document.createElement("article");
  setlistCard.className = "release-card";
  const tag = document.createElement("span");
  tag.className = "release-tag";
  tag.textContent = "Setlist";
  const title = document.createElement("h3");
  title.textContent = "Концертная программа";
  const description = document.createElement("p");
  description.textContent = "Сет группы для близкой сцены, фестивалей и громких клубных вечеров.";
  const list = document.createElement("ol");
  list.className = "setlist";
  setlist.forEach((song) => {
    const item = document.createElement("li");
    item.textContent = song;
    list.append(item);
  });
  const link = document.createElement("a");
  link.href = "#contact";
  link.textContent = "Пригласить группу";
  setlistCard.append(tag, title, description, list, link);

  grid.replaceChildren(...releaseCards, setlistCard);
};

const renderShows = (shows = []) => {
  const list = document.querySelector(".show-list");
  if (!list) return;
  list.replaceChildren(...shows.map((show) => {
    const card = document.createElement("article");
    card.className = `show-item ${show.className || ""}`.trim();
    const time = document.createElement("time");
    time.dateTime = show.date;
    time.textContent = show.label;
    const copy = document.createElement("div");
    const title = document.createElement("h3");
    title.textContent = show.title;
    const description = document.createElement("p");
    description.textContent = show.description;
    copy.append(title, description);
    const link = document.createElement("a");
    link.href = show.url || "#contact";
    link.textContent = show.linkLabel || "Подробнее";
    if (show.url && show.url.startsWith("http")) {
      link.target = "_blank";
      link.rel = "noreferrer";
    }
    card.append(time, copy, link);
    return card;
  }));
};

const applyContent = (content) => {
  if (content.site) {
    document.title = content.site.title || document.title;
    document.querySelector("meta[name='description']")?.setAttribute("content", content.site.description || "");
    setHref(".header-link", content.site.vkUrl);
    setHref(".site-footer a", content.site.vkUrl);
  }

  if (content.hero) {
    setText(".eyebrow", content.hero.eyebrow);
    setText(".hero h1", content.hero.title);
    setText(".hero-copy", content.hero.copy);
    setText(".hero-actions .primary", content.hero.primaryLabel);
    setText(".hero-actions .secondary", content.hero.secondaryLabel);
    setText(".hero-status span", content.hero.statusLabel);
    setText(".hero-status strong", content.hero.statusText);
  }

  if (content.intro) {
    setText(".intro .section-kicker", content.intro.kicker);
    setText(".intro h2", content.intro.title);
    setText(".intro > p", content.intro.copy);
  }

  renderMembers(content.members);
  renderSongs(content.songs);
  renderVideos(content.videos);
  renderReleases(content.releaseCards, content.setlist);
  renderShows(content.shows);

  if (content.contact) {
    setText(".contact .section-kicker", content.contact.kicker);
    setText(".contact h2", content.contact.title);
    setText(".contact p:last-child", content.contact.copy);
    setText(".contact .button", content.contact.buttonLabel);
    setHref(".contact .button", content.contact.url);
  }
};

fetch("content.json", { cache: "no-store" })
  .then((response) => response.ok ? response.json() : null)
  .then((content) => {
    if (content) applyContent(content);
  })
  .catch(() => {});

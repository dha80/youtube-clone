// ===== Data =====
// Sample videos and Shorts from fictional channels.
const CHANNELS = {
    "Code Corner": { avatar: "images/channels/code-corner.jpg", subs: "312K", verified: true },
    "Byte Academy": { avatar: "images/channels/byte-academy.jpg", subs: "1.2M", verified: true },
    "Frontend Lab": { avatar: "images/channels/frontend-lab.jpg", subs: "98K", verified: false },
    "Pixel Studio": { avatar: "images/channels/pixel-studio.jpg", subs: "540K", verified: true },
    "Dev Journey": { avatar: "images/channels/dev-journey.jpg", subs: "76K", verified: false },
};

const videos = [
    { id: "v7", title: "How I Got My First Front-End Job", channel: "Dev Journey", views: 43000, daysAgo: 1, duration: "22:41", category: "Career", thumb: "images/thumbs/desk-setup.jpg", likes: 3900 },
    { id: "v6", title: "Async/Await Explained Simply", channel: "Byte Academy", views: 610000, daysAgo: 2, duration: "15:09", category: "JavaScript", thumb: "images/thumbs/delivery.jpg", likes: 19500 },
    { id: "v12", title: "Writing a Developer Resume That Gets Interviews", channel: "Dev Journey", views: 59000, daysAgo: 3, duration: "16:44", category: "Career", thumb: "images/thumbs/laptop-breakfast.jpg", likes: 2800 },
    { id: "v11", title: "CSS Animations: From Zero to Hero", channel: "Code Corner", views: 97000, daysAgo: 4, duration: "25:00", category: "CSS", thumb: "images/thumbs/card-design.jpg", likes: 4500 },
    { id: "v1", title: "Learn CSS Grid in 20 Minutes", channel: "Code Corner", views: 245000, daysAgo: 5, duration: "20:14", category: "CSS", thumb: "images/thumbs/dashboard.jpg", likes: 8400 },
    { id: "v3", title: "Build a Responsive Navbar with HTML & CSS", channel: "Frontend Lab", views: 67000, daysAgo: 6, duration: "14:37", category: "HTML", thumb: "images/thumbs/wax-pro.jpg", likes: 2100 },
    { id: "v10", title: "10 JavaScript Projects for Your Portfolio", channel: "Dev Journey", views: 128000, daysAgo: 7, duration: "27:33", category: "JavaScript", thumb: "images/thumbs/portfolio.jpg", likes: 7300 },
    { id: "v5", title: "Flexbox vs Grid: When to Use Which?", channel: "Code Corner", views: 154000, daysAgo: 10, duration: "11:26", category: "CSS", thumb: "images/thumbs/services-layout.jpg", likes: 6200 },
    { id: "v8", title: "Semantic HTML: Write Better Markup", channel: "Frontend Lab", views: 38000, daysAgo: 14, duration: "09:58", category: "HTML", thumb: "images/thumbs/sign-in-form.jpg", likes: 1700 },
    { id: "v2", title: "JavaScript Array Methods You Must Know", channel: "Byte Academy", views: 1320000, daysAgo: 21, duration: "18:02", category: "JavaScript", thumb: "images/thumbs/analytics.jpg", likes: 41000 },
    { id: "v9", title: "Color Theory for UI Designers", channel: "Pixel Studio", views: 276000, daysAgo: 30, duration: "13:15", category: "Design", thumb: "images/thumbs/design-gallery.jpg", likes: 11800 },
    { id: "v4", title: "Figma for Beginners: Design Your First App", channel: "Pixel Studio", views: 890000, daysAgo: 45, duration: "32:50", category: "Design", thumb: "images/thumbs/bank-app.jpg", likes: 27000 },
];

const shorts = [
    { id: "s1", short: true, title: "Study with me: UI design notes", channel: "Pixel Studio", views: 84000, daysAgo: 2, category: "Design", thumb: "images/shorts/study-notes.jpg", likes: 5100 },
    { id: "s2", short: true, title: "Building a chart in 60 seconds", channel: "Code Corner", views: 212000, daysAgo: 3, category: "JavaScript", thumb: "images/shorts/chart-in-60s.jpg", likes: 9800 },
    { id: "s3", short: true, title: "Weekend break: shipwreck photo walk", channel: "Dev Journey", views: 31000, daysAgo: 5, category: "Career", thumb: "images/shorts/shipwreck.jpg", likes: 1400 },
    { id: "s4", short: true, title: "A desert hike to reset after a sprint", channel: "Dev Journey", views: 27000, daysAgo: 8, category: "Career", thumb: "images/shorts/desert-hike.jpg", likes: 1100 },
    { id: "s5", short: true, title: "Cozy café ambience for coding", channel: "Byte Academy", views: 450000, daysAgo: 12, category: "JavaScript", thumb: "images/shorts/cafe.jpg", likes: 22000 },
];

const ALL_ITEMS = [...videos, ...shorts];
const byId = new Map(ALL_ITEMS.map((v) => [v.id, v]));

const CATEGORIES = ["All", "JavaScript", "CSS", "HTML", "Design", "Career"];
const STORAGE_KEY = "yt-clone-state";
const DEFAULT_SUBSCRIPTIONS = ["Code Corner", "Byte Academy", "Frontend Lab", "Pixel Studio"];
const NEW_DAYS = 3; // uploads this recent show a blue "new" dot

// ===== Elements =====
const grid = document.getElementById("video-grid");
const gridMore = document.getElementById("video-grid-more");
const shortsShelf = document.getElementById("shorts-shelf");
const shortsRow = document.getElementById("shorts-row");
const chipsBar = document.getElementById("chips");
const chipsNext = document.getElementById("chips-next");
const viewTitle = document.getElementById("view-title");
const emptyState = document.getElementById("empty-state");
const emptyIcon = document.getElementById("empty-icon");
const emptyText = document.getElementById("empty-text");
const searchForm = document.getElementById("search-form");
const searchInput = document.getElementById("search-input");
const menuButton = document.getElementById("menu-btn");
const backdrop = document.getElementById("backdrop");
const channelList = document.getElementById("channel-list");
const subsDot = document.getElementById("subs-dot");
const dialog = document.getElementById("watch-dialog");
const cardMenu = document.getElementById("card-menu");

// ===== State (liked, saved, subscriptions, history persist in the browser) =====
function loadSaved() {
    try {
        const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
        if (saved && typeof saved === "object") return saved;
    } catch {
        // ignore corrupted or unavailable storage
    }
    return {};
}

const saved = loadSaved();
const liked = new Set(saved.liked || []);
const watchLater = new Set(saved.watchLater || []);
const subscribed = new Set(Array.isArray(saved.subscribed) ? saved.subscribed : DEFAULT_SUBSCRIPTIONS);
let history = Array.isArray(saved.history) ? saved.history.filter((id) => byId.has(id)) : [];

function persist() {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify({
            liked: [...liked],
            watchLater: [...watchLater],
            subscribed: [...subscribed],
            history,
        }));
    } catch {
        // storage unavailable: everything still works for this visit
    }
}

const state = { view: "home", category: "All", query: "", channel: "" };

// ===== Formatting helpers =====
function formatViews(n) {
    if (n >= 1e6) return (n / 1e6).toFixed(1).replace(".0", "") + "M";
    if (n >= 1e3) return Math.round(n / 1e3) + "K";
    return String(n);
}

function formatAgo(days) {
    if (days < 1) return "today";
    if (days === 1) return "1 day ago";
    if (days < 7) return `${days} days ago`;
    if (days < 30) {
        const w = Math.floor(days / 7);
        return w === 1 ? "1 week ago" : `${w} weeks ago`;
    }
    if (days < 365) {
        const m = Math.floor(days / 30);
        return m === 1 ? "1 month ago" : `${m} months ago`;
    }
    const y = Math.floor(days / 365);
    return y === 1 ? "1 year ago" : `${y} years ago`;
}

function el(tag, className, text) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
}

function icon(name, className = "", outlined = false) {
    const i = el("i", ((outlined ? "material-icons-outlined " : "material-icons ") + className).trim(), name);
    i.setAttribute("aria-hidden", "true");
    return i;
}

function img(src, className, alt = "") {
    const node = el("img", className);
    node.src = src;
    node.alt = alt;
    node.loading = "lazy";
    node.decoding = "async";
    return node;
}

function channelHasNew(name) {
    return ALL_ITEMS.some((v) => v.channel === name && v.daysAgo <= NEW_DAYS);
}

// ===== Rendering: chips =====
function renderChips() {
    chipsBar.replaceChildren(...CATEGORIES.map((category) => {
        const chip = el("button", "chip" + (category === state.category ? " active" : ""), category);
        chip.type = "button";
        chip.setAttribute("role", "tab");
        chip.setAttribute("aria-selected", String(category === state.category));
        chip.addEventListener("click", () => {
            state.category = category;
            render();
        });
        return chip;
    }));
    updateChipsArrow();
}

function updateChipsArrow() {
    const max = chipsBar.scrollWidth - chipsBar.clientWidth;
    chipsNext.hidden = max <= 1 || chipsBar.scrollLeft >= max - 1;
}

chipsNext.addEventListener("click", () => chipsBar.scrollBy({ left: 240, behavior: "smooth" }));
chipsBar.addEventListener("scroll", updateChipsArrow);

// ===== Rendering: cards =====
function moreButton(video) {
    const more = el("button", "more-btn");
    more.type = "button";
    more.setAttribute("aria-label", "More actions");
    more.setAttribute("aria-haspopup", "menu");
    more.append(icon("more_vert"));
    more.addEventListener("click", (e) => {
        e.stopPropagation();
        openCardMenu(video, more);
    });
    return more;
}

function createCard(video) {
    const card = el("article", "video-card");
    const info = CHANNELS[video.channel];

    const thumb = el("div", "thumb" + (video.short ? " thumb-short" : ""));
    thumb.append(img(video.thumb, "thumb-img"));
    thumb.append(el("span", "duration", video.short ? "SHORTS" : video.duration));

    const details = el("div", "video-details");
    const avatar = img(info.avatar, "channel-avatar", "");

    const text = el("div", "video-info-text");
    const title = el("h3", "video-title");
    const open = el("button", "card-link", video.title);
    open.type = "button";
    open.addEventListener("click", () => openVideo(video));
    title.append(open);

    const channel = el("p", "channel-name", video.channel);
    if (info.verified) {
        const check = icon("check_circle", "verified");
        check.setAttribute("aria-label", "Verified");
        check.removeAttribute("aria-hidden");
        channel.append(check);
    }
    const stats = el("p", "video-stats", `${formatViews(video.views)} views • ${formatAgo(video.daysAgo)}`);
    if (liked.has(video.id)) stats.append(" ", icon("thumb_up", "liked-badge"));
    text.append(title, channel, stats);

    details.append(avatar, text, moreButton(video));
    card.append(thumb, details);
    return card;
}

function createShortCard(video) {
    const card = el("article", "short-card");
    const thumb = el("div", "short-thumb");
    thumb.append(img(video.thumb, "thumb-img"));

    const row = el("div", "short-details");
    const text = el("div", "video-info-text");
    const title = el("h3", "video-title");
    const open = el("button", "card-link", video.title);
    open.type = "button";
    open.addEventListener("click", () => openVideo(video));
    title.append(open);
    text.append(title, el("p", "video-stats", `${formatViews(video.views)} views`));

    row.append(text, moreButton(video));
    card.append(thumb, row);
    return card;
}

// ===== Rendering: sidebar channels =====
function renderChannelList() {
    const names = Object.keys(CHANNELS).filter((n) => subscribed.has(n));
    if (!names.length) {
        channelList.replaceChildren(el("p", "channel-empty", "Subscribe to channels to see them here."));
    } else {
        channelList.replaceChildren(...names.map((name) => {
            const link = el("a", "nav-link channel-link" + (state.view === "channel" && state.channel === name ? " active" : ""));
            link.href = "#";
            link.append(img(CHANNELS[name].avatar, "nav-avatar"), el("span", "", name));
            if (channelHasNew(name)) {
                const dot = el("span", "new-dot");
                dot.setAttribute("aria-label", "New videos");
                link.append(dot);
            }
            link.addEventListener("click", (e) => {
                e.preventDefault();
                goTo("channel", name);
            });
            return link;
        }));
    }
    subsDot.hidden = !names.some(channelHasNew);
}

// ===== Filtering =====
function matchesFilters(v) {
    if (state.category !== "All" && v.category !== state.category) return false;
    const q = state.query.trim().toLowerCase();
    if (q) {
        return v.title.toLowerCase().includes(q) ||
            v.channel.toLowerCase().includes(q) ||
            v.category.toLowerCase().includes(q);
    }
    return true;
}

function getList() {
    switch (state.view) {
        case "trending": return [...videos].sort((a, b) => b.views - a.views);
        case "liked": return ALL_ITEMS.filter((v) => liked.has(v.id));
        case "watch-later": return ALL_ITEMS.filter((v) => watchLater.has(v.id));
        case "history": return history.map((id) => byId.get(id));
        case "subscriptions": return videos.filter((v) => subscribed.has(v.channel));
        case "channel": return ALL_ITEMS.filter((v) => v.channel === state.channel);
        case "shorts": return [...shorts];
        default: return [...videos].sort((a, b) => a.daysAgo - b.daysAgo);
    }
}

const VIEW_TITLES = {
    trending: "Trending",
    liked: "Liked videos",
    "watch-later": "Watch later",
    history: "Watch history",
    subscriptions: "Subscriptions",
    shorts: "Shorts",
    music: "YouTube Music",
};

const EMPTY_MESSAGES = {
    liked: "Videos you like will show up here.",
    "watch-later": "Save videos to watch later and they'll show up here.",
    history: "Videos you watch will show up here.",
    subscriptions: "Subscribe to a channel and its videos will show up here.",
    music: "Music isn't part of this demo yet.",
};

// How many cards fit in one row of the grid right now
let renderedCols = 0;
function gridColumns() {
    const tracks = getComputedStyle(grid).gridTemplateColumns.split(" ").filter(Boolean);
    return Math.max(1, tracks.length);
}

function render() {
    renderChips();
    renderChannelList();

    const list = state.view === "music" ? [] : getList().filter(matchesFilters);
    const q = state.query.trim();
    const isHome = state.view === "home" && !q && state.category === "All";
    const isShortsView = state.view === "shorts";

    grid.classList.toggle("shorts-grid", isShortsView);
    if (isHome) {
        // Like the design: one full row of videos, the Shorts shelf, then the rest
        const cols = gridColumns();
        grid.replaceChildren(...list.slice(0, cols).map(createCard));
        shortsRow.replaceChildren(...shorts.map(createShortCard));
        gridMore.replaceChildren(...list.slice(cols).map(createCard));
        renderedCols = cols;
    } else {
        grid.replaceChildren(...list.map(isShortsView ? createShortCard : createCard));
        gridMore.replaceChildren();
    }
    shortsShelf.hidden = !isHome;
    gridMore.hidden = !isHome;

    if (q) viewTitle.textContent = `Results for "${q}"`;
    else if (state.view === "channel") viewTitle.textContent = state.channel;
    else viewTitle.textContent = VIEW_TITLES[state.view] || "";
    viewTitle.hidden = !viewTitle.textContent;

    emptyState.hidden = list.length > 0;
    emptyIcon.textContent = state.view === "music" ? "music_note" : "search_off";
    emptyText.textContent = q || state.category !== "All"
        ? "No videos match your search."
        : EMPTY_MESSAGES[state.view] || "No videos found.";
}

// ===== Card menu (three dots) =====
const menuLater = document.getElementById("menu-later");
const menuLike = document.getElementById("menu-like");
let menuVideo = null;

function openCardMenu(video, anchor) {
    menuVideo = video;
    menuLater.querySelector("span").textContent = watchLater.has(video.id) ? "Remove from Watch Later" : "Save to Watch Later";
    menuLike.querySelector("span").textContent = liked.has(video.id) ? "Remove like" : "Like";
    cardMenu.hidden = false;

    const r = anchor.getBoundingClientRect();
    const w = cardMenu.offsetWidth;
    const h = cardMenu.offsetHeight;
    const left = Math.max(8, Math.min(r.right - w, window.innerWidth - w - 8));
    const top = r.bottom + h + 8 > window.innerHeight ? r.top - h - 4 : r.bottom + 4;
    cardMenu.style.left = `${left + window.scrollX}px`;
    cardMenu.style.top = `${top + window.scrollY}px`;
    menuLater.focus();
}

function closeCardMenu() {
    cardMenu.hidden = true;
    menuVideo = null;
}

menuLater.addEventListener("click", () => {
    toggle(watchLater, menuVideo.id);
    closeCardMenu();
    render();
});

menuLike.addEventListener("click", () => {
    toggle(liked, menuVideo.id);
    closeCardMenu();
    render();
});

document.addEventListener("click", (e) => {
    if (!cardMenu.hidden && !cardMenu.contains(e.target)) closeCardMenu();
});

document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && !cardMenu.hidden) closeCardMenu();
});

window.addEventListener("resize", closeCardMenu);

// ===== Watch dialog =====
const watchEls = {
    player: document.getElementById("player"),
    playerImg: document.getElementById("player-img"),
    title: document.getElementById("watch-title"),
    avatar: document.getElementById("watch-avatar"),
    channel: document.getElementById("watch-channel"),
    subs: document.getElementById("watch-subs"),
    subscribe: document.getElementById("subscribe-btn"),
    like: document.getElementById("like-btn"),
    likeCount: document.getElementById("like-count"),
    later: document.getElementById("later-btn"),
    stats: document.getElementById("watch-stats"),
    description: document.getElementById("watch-description"),
};

let currentVideo = null;

function toggle(set, value) {
    if (set.has(value)) set.delete(value);
    else set.add(value);
    persist();
}

function updateWatchButtons() {
    const v = currentVideo;
    const isLiked = liked.has(v.id);
    watchEls.like.classList.toggle("active", isLiked);
    watchEls.like.setAttribute("aria-pressed", String(isLiked));
    watchEls.likeCount.textContent = formatViews(v.likes + (isLiked ? 1 : 0));

    const isSaved = watchLater.has(v.id);
    watchEls.later.classList.toggle("active", isSaved);
    watchEls.later.setAttribute("aria-pressed", String(isSaved));
    watchEls.later.querySelector("span").textContent = isSaved ? "Saved" : "Save";

    const isSub = subscribed.has(v.channel);
    watchEls.subscribe.classList.toggle("subscribed", isSub);
    watchEls.subscribe.textContent = isSub ? "Subscribed" : "Subscribe";
}

function openVideo(video) {
    currentVideo = video;
    const info = CHANNELS[video.channel];
    watchEls.player.classList.toggle("is-short", Boolean(video.short));
    watchEls.playerImg.src = video.thumb;
    watchEls.title.textContent = video.title;
    watchEls.avatar.src = info.avatar;
    watchEls.channel.textContent = video.channel;
    watchEls.subs.textContent = `${info.subs} subscribers`;
    watchEls.stats.textContent = `${video.views.toLocaleString("en-US")} views • ${formatAgo(video.daysAgo)}`;
    watchEls.description.textContent =
        `In this ${video.category} ${video.short ? "short" : "video"} from ${video.channel}, we walk through "${video.title}" step by step with practical examples you can follow along with.`;

    history = [video.id, ...history.filter((id) => id !== video.id)].slice(0, 30);
    persist();

    updateWatchButtons();
    dialog.showModal();
}

watchEls.like.addEventListener("click", () => { toggle(liked, currentVideo.id); updateWatchButtons(); });
watchEls.later.addEventListener("click", () => { toggle(watchLater, currentVideo.id); updateWatchButtons(); });
watchEls.subscribe.addEventListener("click", () => { toggle(subscribed, currentVideo.channel); updateWatchButtons(); });

document.getElementById("close-dialog").addEventListener("click", () => dialog.close());

// Close when clicking outside the dialog box
dialog.addEventListener("click", (e) => {
    if (e.target === dialog) dialog.close();
});

// Refresh so liked badges, the channel list and filtered views stay current
dialog.addEventListener("close", render);

// ===== Search =====
searchForm.addEventListener("submit", (e) => {
    e.preventDefault();
    state.query = searchInput.value;
    render();
});

searchInput.addEventListener("input", () => {
    state.query = searchInput.value;
    render();
});

document.getElementById("mic-btn").addEventListener("click", () => searchInput.focus());

// ===== Sidebar =====
function isWide() {
    return window.innerWidth > 1100;
}

function closeOverlaySidebar() {
    document.body.classList.remove("sidebar-open");
    backdrop.hidden = true;
}

menuButton.addEventListener("click", () => {
    if (isWide()) {
        document.body.classList.toggle("sidebar-collapsed");
        if (!shortsShelf.hidden && gridColumns() !== renderedCols) render();
    } else {
        const open = document.body.classList.toggle("sidebar-open");
        backdrop.hidden = !open;
    }
});

backdrop.addEventListener("click", closeOverlaySidebar);

window.addEventListener("resize", () => {
    if (isWide()) closeOverlaySidebar();
    updateChipsArrow();
    // Keep the first row full when the number of columns changes
    if (!shortsShelf.hidden && gridColumns() !== renderedCols) render();
});

const navLinks = document.querySelectorAll("nav > .nav-link");

function goTo(view, channel = "") {
    state.view = view;
    state.channel = channel;
    state.category = "All";
    state.query = "";
    searchInput.value = "";
    navLinks.forEach((l) => {
        const active = l.dataset.view === view;
        l.classList.toggle("active", active);
        // Filled icon for the active item, outlined for the rest (like YouTube)
        const i = l.querySelector("i[data-icon]");
        if (i) i.className = active ? "material-icons" : "material-icons-outlined";
    });
    closeOverlaySidebar();
    render();
    window.scrollTo({ top: 0 });
}

navLinks.forEach((link) => {
    link.addEventListener("click", (e) => {
        e.preventDefault();
        goTo(link.dataset.view);
    });
});

document.querySelector(".nav-heading").addEventListener("click", (e) => {
    e.preventDefault();
    goTo("subscriptions");
});

// Logo goes back home
document.getElementById("logo-link").addEventListener("click", (e) => {
    e.preventDefault();
    goTo("home");
});

goTo("home");

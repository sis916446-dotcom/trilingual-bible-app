let booksData = [];
let currentBookIndex = 0;
let activeLang = "all";
let activeTestament = "OT";

async function initApp() {
  const res = await fetch("../data/books.json");
  booksData = await res.json();

  setupIndexUI();
  populateChapters(booksData[currentBookIndex], 1);
  await loadSelectedChapter();

  document.getElementById("chapter-select").addEventListener("change", loadSelectedChapter);

  document.querySelectorAll("#lang-pills .pill-btn").forEach((btn) => {
    btn.addEventListener("click", async () => {
      document.querySelectorAll("#lang-pills .pill-btn").forEach((b) => b.classList.remove("active"));
      btn.classList.add("active");
      activeLang = btn.dataset.lang;
      await loadSelectedChapter();
    });
  });

  document.getElementById("prev-chapter").addEventListener("click", () => stepChapter(-1));
  document.getElementById("next-chapter").addEventListener("click", () => stepChapter(1));
}

function setupIndexUI() {
  const indexView = document.getElementById("index-view");
  const readerView = document.getElementById("reader-view");
  const tabOT = document.getElementById("tab-ot");
  const tabNT = document.getElementById("tab-nt");

  document.getElementById("open-index-btn").addEventListener("click", () => {
    readerView.style.display = "none";
    indexView.style.display = "block";
    renderBooksIndex();
  });

  document.getElementById("close-index-btn").addEventListener("click", () => {
    indexView.style.display = "none";
    readerView.style.display = "block";
  });

  tabOT.addEventListener("click", () => {
    activeTestament = "OT";
    tabOT.classList.add("active");
    tabNT.classList.remove("active");
    renderBooksIndex();
  });

  tabNT.addEventListener("click", () => {
    activeTestament = "NT";
    tabNT.classList.add("active");
    tabOT.classList.remove("active");
    renderBooksIndex();
  });
}

function renderBooksIndex() {
  const listEl = document.getElementById("books-list");
  listEl.innerHTML = "";

  const filtered = booksData
    .map((book, idx) => ({ book, idx }))
    .filter(({ book }) => book.testament === activeTestament);

  filtered.forEach(({ book, idx }, i) => {
    const row = document.createElement("div");
    row.style.cssText =
      "display:flex; justify-content:space-between; align-items:center; padding:14px 12px; margin-bottom:8px; background:#1c1c1e; border:1px solid #2c2c2e; border-radius:8px; cursor:pointer;";

    const left = document.createElement("span");
    left.textContent = `${book.am} · ${book.om}`;
    left.style.fontWeight = "600";

    const right = document.createElement("span");
    right.textContent = `${i + 1}`;
    right.style.color = "#f5b82e";
    right.style.fontWeight = "700";

    row.appendChild(left);
    row.appendChild(right);

    row.addEventListener("click", async () => {
      currentBookIndex = idx;
      populateChapters(book, 1);
      document.getElementById("index-view").style.display = "none";
      document.getElementById("reader-view").style.display = "block";
      await loadSelectedChapter();
      window.scrollTo({ top: 0, behavior: "smooth" });
    });

    listEl.appendChild(row);
  });
}

function populateChapters(book, selectedChapter = 1) {
  const chapterSelect = document.getElementById("chapter-select");
  chapterSelect.innerHTML = "";
  for (let c = 1; c <= book.chapters; c++) {
    const opt = document.createElement("option");
    opt.value = c;
    opt.textContent = `${c}`;
    if (c === selectedChapter) opt.selected = true;
    chapterSelect.appendChild(opt);
  }
}

async function stepChapter(delta) {
  const chapterSelect = document.getElementById("chapter-select");
  const currentBook = booksData[currentBookIndex];
  const currentChapter = parseInt(chapterSelect.value, 10);

  const nextChap = currentChapter + delta;
  if (nextChap >= 1 && nextChap <= currentBook.chapters) {
    chapterSelect.value = nextChap;
    await loadSelectedChapter();
    window.scrollTo({ top: 0, behavior: "smooth" });
  } else if (delta > 0 && currentBookIndex < booksData.length - 1) {
    currentBookIndex += 1;
    populateChapters(booksData[currentBookIndex], 1);
    await loadSelectedChapter();
    window.scrollTo({ top: 0, behavior: "smooth" });
  } else if (delta < 0 && currentBookIndex > 0) {
    currentBookIndex -= 1;
    const prevBook = booksData[currentBookIndex];
    populateChapters(prevBook, prevBook.chapters);
    await loadSelectedChapter();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
}

function updateLabels(book, chapterNum) {
  document.getElementById("top-ref").textContent = `${book.am} (${book.om}) ${chapterNum}`;
  document.getElementById("bottom-ref").textContent = `${book.am} ${chapterNum}`;
  document.getElementById("chapter-heading").textContent = `ምዕራፍ ${chapterNum}`;
}

async function loadSelectedChapter() {
  const book = booksData[currentBookIndex];
  const chapterNum = document.getElementById("chapter-select").value;
  const container = document.getElementById("verses-container");

  updateLabels(book, chapterNum);

  try {
    const res = await fetch(`../data/chapters/${book.id}/${chapterNum}.json`);
    if (!res.ok) throw new Error("Not found");
    const data = await res.json();
    renderVerses(data.verses || []);
  } catch (e) {
    container.innerHTML = `<div class="verse-item"><p class="verse-text">ለ <strong>${book.am}</strong> ምዕራፍ <strong>${chapterNum}</strong> የቁጥር ፋይል ገና አልተዘጋጀም።</p></div>`;
  }
}

function renderVerses(verses) {
  const container = document.getElementById("verses-container");
  container.innerHTML = "";

  const langsToShow = activeLang === "all" ? ["am", "om", "en"] : [activeLang];

  verses.forEach((v) => {
    const item = document.createElement("div");
    item.className = "verse-item";

    langsToShow.forEach((lang, idx) => {
      const text = v[lang] || (activeLang !== "all" ? "[ጽሑፍ አልገባም]" : "");
      if (!text) return;

      const p = document.createElement("p");
      p.className = idx === 0 ? "verse-text" : "verse-sub";

      if (idx === 0) {
        const numSpan = document.createElement("span");
        numSpan.className = "verse-num";
        numSpan.textContent = `${v.verse} `;
        p.appendChild(numSpan);
        p.appendChild(document.createTextNode(text));
      } else {
        p.textContent = text;
      }
      item.appendChild(p);
    });

    container.appendChild(item);
  });
}

initApp();

let booksData = [];
let activeLang = "all";

async function initApp() {
  const res = await fetch("../data/books.json");
  booksData = await res.json();

  const bookSelect = document.getElementById("book-select");
  bookSelect.innerHTML = "";

  booksData.forEach((book) => {
    const opt = document.createElement("option");
    opt.value = book.id;
    opt.textContent = `${book.am} | ${book.om}`;
    bookSelect.appendChild(opt);
  });

  populateChapters(booksData[0], 1);
  await loadSelectedChapter();

  bookSelect.addEventListener("change", async () => {
    const selectedBook = booksData.find((b) => b.id === bookSelect.value);
    populateChapters(selectedBook, 1);
    await loadSelectedChapter();
  });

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
  const bookSelect = document.getElementById("book-select");
  const chapterSelect = document.getElementById("chapter-select");
  const bookIndex = booksData.findIndex((b) => b.id === bookSelect.value);
  const currentBook = booksData[bookIndex];
  const currentChapter = parseInt(chapterSelect.value, 10);

  const nextChap = currentChapter + delta;
  if (nextChap >= 1 && nextChap <= currentBook.chapters) {
    chapterSelect.value = nextChap;
    await loadSelectedChapter();
    window.scrollTo({ top: 0, behavior: "smooth" });
  } else if (delta > 0 && bookIndex < booksData.length - 1) {
    const nextBook = booksData[bookIndex + 1];
    bookSelect.value = nextBook.id;
    populateChapters(nextBook, 1);
    await loadSelectedChapter();
    window.scrollTo({ top: 0, behavior: "smooth" });
  } else if (delta < 0 && bookIndex > 0) {
    const prevBook = booksData[bookIndex - 1];
    bookSelect.value = prevBook.id;
    populateChapters(prevBook, prevBook.chapters);
    await loadSelectedChapter();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }
}

function updateLabels(book, chapterNum) {
  const refText = `${book.am} (${book.om}) ${chapterNum}`;
  document.getElementById("top-ref").textContent = refText;
  document.getElementById("bottom-ref").textContent = `${book.am} ${chapterNum}`;
  document.getElementById("chapter-heading").textContent = `ምዕራፍ ${chapterNum}`;
}

async function loadSelectedChapter() {
  const bookId = document.getElementById("book-select").value;
  const chapterNum = document.getElementById("chapter-select").value;
  const book = booksData.find((b) => b.id === bookId);
  const container = document.getElementById("verses-container");

  updateLabels(book, chapterNum);

  try {
    const res = await fetch(`../data/chapters/${bookId}/${chapterNum}.json`);
    if (!res.ok) throw new Error("Not found");
    const data = await res.json();
    renderVerses(data.verses || []);
  } catch (e) {
    container.innerHTML = `<div class="verse-item"><p class="verse-text">ለ <strong>${book.am}</strong> ምዕራፍ <strong>${chapterNum}</strong> የቁጥር ፋይል (<code>data/chapters/${bookId}/${chapterNum}.json</code>) ገና አልተዘጋጀም።</p></div>`;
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
      const text = v[lang];
      if (!text) return;
      const p = document.createElement("p");
      p.className = idx === 0 ? "verse-text" : "verse-sub";

      if (idx === 0) {
        const numSpan = document.createElement("span");
        numSpan.className = "verse-num";
        numSpan.textContent = v.verse;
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

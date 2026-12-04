let booksData = [];

async function initApp() {
  const res = await fetch("../data/books.json");
  booksData = await res.json();

  const bookSelect = document.getElementById("book-select");
  bookSelect.innerHTML = "";

  booksData.forEach((book) => {
    const opt = document.createElement("option");
    opt.value = book.id;
    opt.textContent = `${book.id}. ${book.am} | ${book.om} (${book.en})`;
    bookSelect.appendChild(opt);
  });

  populateChapters(booksData[0]);
  await loadSelectedChapter();

  bookSelect.addEventListener("change", async () => {
    const selectedBook = booksData.find((b) => b.id === bookSelect.value);
    populateChapters(selectedBook);
    await loadSelectedChapter();
  });

  document.getElementById("chapter-select").addEventListener("change", loadSelectedChapter);

  document.querySelectorAll(".lang-controls input").forEach((cb) => {
    cb.addEventListener("change", loadSelectedChapter);
  });
}

function populateChapters(book) {
  const chapterSelect = document.getElementById("chapter-select");
  chapterSelect.innerHTML = "";
  for (let c = 1; c <= book.chapters; c++) {
    const opt = document.createElement("option");
    opt.value = c;
    opt.textContent = `ምዕራፍ ${c}`;
    chapterSelect.appendChild(opt);
  }
}

function getSelectedLanguages() {
  const langs = [];
  if (document.getElementById("lang-om").checked) langs.push("om");
  if (document.getElementById("lang-am").checked) langs.push("am");
  if (document.getElementById("lang-en").checked) langs.push("en");
  return langs;
}

async function loadSelectedChapter() {
  const bookId = document.getElementById("book-select").value;
  const chapterNum = document.getElementById("chapter-select").value;
  const book = booksData.find((b) => b.id === bookId);
  const container = document.getElementById("verses-container");

  try {
    const res = await fetch(`../data/chapters/${bookId}/${chapterNum}.json`);
    if (!res.ok) throw new Error("Not found");
    const data = await res.json();
    renderVerses(book, chapterNum, data.verses || []);
  } catch (e) {
    container.innerHTML = `<div class="verse-card"><p>ለ <strong>${book.am} (${book.om})</strong> ምዕራፍ <strong>${chapterNum}</strong> የቁጥር ፋይል (<code>data/chapters/${bookId}/${chapterNum}.json</code>) ገና አልተዘጋጀም።</p></div>`;
  }
}

function renderVerses(book, chapterNum, verses) {
  const container = document.getElementById("verses-container");
  const activeLangs = getSelectedLanguages();
  container.innerHTML = "";

  verses.forEach((v) => {
    const card = document.createElement("div");
    card.className = "verse-card";

    const header = document.createElement("div");
    header.className = "verse-num";
    header.textContent = `${book.am} · ${book.om} · ${book.en} ${chapterNum}:${v.verse}`;
    card.appendChild(header);

    activeLangs.forEach((lang) => {
      const p = document.createElement("p");
      p.className = `lang-line lang-${lang}`;
      p.textContent = v[lang] || "";
      card.appendChild(p);
    });

    container.appendChild(card);
  });
}

initApp();

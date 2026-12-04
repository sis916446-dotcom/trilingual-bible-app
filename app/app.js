async function loadChapter() {
  const response = await fetch("../data/sample_genesis_1.json");
  const data = await response.json();
  renderVerses(data);
}

function getSelectedLanguages() {
  const langs = [];
  if (document.getElementById("lang-om").checked) langs.push("om");
  if (document.getElementById("lang-am").checked) langs.push("am");
  if (document.getElementById("lang-en").checked) langs.push("en");
  return langs;
}

function renderVerses(data) {
  const container = document.getElementById("verses-container");
  const activeLangs = getSelectedLanguages();
  container.innerHTML = "";

  data.verses.forEach((v) => {
    const card = document.createElement("div");
    card.className = "verse-card";

    const header = document.createElement("div");
    header.className = "verse-num";
    header.textContent = `${data.book_names.am || data.book} ${data.chapter}:${v.verse}`;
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

document.querySelectorAll(".lang-controls input").forEach((cb) => {
  cb.addEventListener("change", loadChapter);
});

loadChapter();

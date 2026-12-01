
// ==========================================
// PRESSCRAFT NEWSPAPER DESIGNER
// COMPLETE FREE VERSION
// ==========================================

// GET HTML ELEMENTS
const newspaperName = document.getElementById("newspaperName");
const headline = document.getElementById("headline");
const subheadline = document.getElementById("subheadline");
const author = document.getElementById("author");
const category = document.getElementById("category");
const date = document.getElementById("date");
const article = document.getElementById("article");
const images = document.getElementById("images");
const template = document.getElementById("template");
const newspaper = document.getElementById("newspaper");
const imagePlacementControls = document.getElementById("imagePlacementControls");
const previewArticle = document.getElementById("previewArticle");

let previewImageURLs = [];
let newspaperGenerated = false;

// SET DEFAULT DATE
if (date) {
    date.value = new Date().toISOString().split("T")[0];
}

// ==========================================
// IMAGE POSITIONS
// ==========================================

const imagePositions = [
    ["top-page", "Very top of newspaper"],
    ["above-name", "Above newspaper name"],
    ["below-name", "Below newspaper name"],
    ["above-headline", "Above headline"],
    ["below-headline", "Below headline"],
    ["below-subheadline", "Below subheadline"],
    ["before-article", "Before article text"],
    ["left-article", "Left side of article"],
    ["right-article", "Right side of article"],
    ["between-paragraphs", "Between paragraphs"],
    ["after-article", "Below article text"]
];

function getParagraphTexts() {
    return article.value
        .split(/\n\s*\n/)
        .map(text => text.trim())
        .filter(Boolean);
}

// ==========================================
// IMAGE URL MANAGEMENT
// ==========================================

function releasePreviewImageURLs() {
    previewImageURLs.forEach(url => URL.revokeObjectURL(url));
    previewImageURLs = [];
}

function makePreviewImage(file) {
    const image = document.createElement("img");
    const imageURL = URL.createObjectURL(file);

    previewImageURLs.push(imageURL);

    image.className = "newspaper-image";
    image.alt = file.name;
    image.src = imageURL;
    image.loading = "eager";

    return image;
}

// ==========================================
// IMAGE POSITION CONTROLS
// ==========================================

if (images) {
    images.addEventListener("change", function () {
        newspaperGenerated = false;
        renderImagePlacementControls();
    });
}

function renderImagePlacementControls() {
    if (!imagePlacementControls || !images) return;

    imagePlacementControls.innerHTML = "";

    const files = Array.from(images.files)
        .filter(file => file.type.startsWith("image/"));

    if (!files.length) {
        imagePlacementControls.innerHTML =
            '<p class="empty-controls">Upload pictures to choose their positions.</p>';
        return;
    }

    const paragraphCount = Math.max(getParagraphTexts().length, 1);

    files.forEach((file, index) => {
        const card = document.createElement("div");
        card.className = "image-placement-card";

        const title = document.createElement("p");
        title.className = "image-file-name";
        title.textContent = `${index + 1}. ${file.name}`;

        const positionLabel = document.createElement("label");
        positionLabel.textContent = "Choose picture position";

        const positionSelect = document.createElement("select");
        positionSelect.className = "image-position-select";

        imagePositions.forEach(([value, label]) => {
            const option = document.createElement("option");
            option.value = value;
            option.textContent = label;
            positionSelect.appendChild(option);
        });

        positionSelect.value = "below-headline";

        const paragraphWrap = document.createElement("div");
        paragraphWrap.className = "conditional-image-setting";

        const paragraphLabel = document.createElement("label");
        paragraphLabel.textContent = "Place after which paragraph?";

        const paragraphSelect = document.createElement("select");
        paragraphSelect.className = "image-paragraph-select";

        for (let number = 1; number <= paragraphCount; number++) {
            const option = document.createElement("option");
            option.value = String(number);
            option.textContent = `After paragraph ${number}`;
            paragraphSelect.appendChild(option);
        }

        const alignmentLabel = document.createElement("label");
        alignmentLabel.textContent = "Picture alignment";

        const alignmentSelect = document.createElement("select");
        alignmentSelect.className = "image-alignment-select";

        [
            ["center", "Centered"],
            ["left", "Left"],
            ["right", "Right"]
        ].forEach(([value, label]) => {
            const option = document.createElement("option");
            option.value = value;
            option.textContent = label;
            alignmentSelect.appendChild(option);
        });

        paragraphWrap.append(
            paragraphLabel,
            paragraphSelect,
            alignmentLabel,
            alignmentSelect
        );

        paragraphWrap.hidden = true;

        positionSelect.addEventListener("change", () => {
            paragraphWrap.hidden =
                positionSelect.value !== "between-paragraphs";
            newspaperGenerated = false;
        });

        paragraphSelect.addEventListener("change", () => {
            newspaperGenerated = false;
        });

        alignmentSelect.addEventListener("change", () => {
            newspaperGenerated = false;
        });

        card.append(
            title,
            positionLabel,
            positionSelect,
            paragraphWrap
        );

        imagePlacementControls.appendChild(card);
    });
}

// ==========================================
// IMAGE SLOTS
// ==========================================

function clearImageSlots() {
    const slotIDs = [
        "topImages",
        "aboveNameImages",
        "belowNameImages",
        "aboveHeadlineImages",
        "belowHeadlineImages",
        "belowSubheadlineImages",
        "beforeArticleImages",
        "afterArticleImages"
    ];

    slotIDs.forEach(id => {
        const slot = document.getElementById(id);
        if (slot) slot.innerHTML = "";
    });
}

function addImageToSlot(file, slotId) {
    const slot = document.getElementById(slotId);

    if (slot) {
        slot.appendChild(makePreviewImage(file));
    }
}

// ==========================================
// PLACE SELECTED IMAGES
// ==========================================

function placeSelectedImages(paragraphElements) {
    const files = Array.from(images.files)
        .filter(file => file.type.startsWith("image/"));

    const cards = Array.from(
        imagePlacementControls.querySelectorAll(".image-placement-card")
    );

    const slots = {
        "top-page": "topImages",
        "above-name": "aboveNameImages",
        "below-name": "belowNameImages",
        "above-headline": "aboveHeadlineImages",
        "below-headline": "belowHeadlineImages",
        "below-subheadline": "belowSubheadlineImages",
        "before-article": "beforeArticleImages",
        "after-article": "afterArticleImages"
    };

    files.forEach((file, index) => {
        const card = cards[index];
        if (!card) return;

        const position = card.querySelector(".image-position-select").value;

        if (slots[position]) {
            addImageToSlot(file, slots[position]);
            return;
        }

        const image = makePreviewImage(file);

        if (position === "left-article") {
            image.classList.add("article-image-left");
            previewArticle.prepend(image);
        } else if (position === "right-article") {
            image.classList.add("article-image-right");
            previewArticle.prepend(image);
        } else if (position === "between-paragraphs") {
            const paragraphNumber = Number(
                card.querySelector(".image-paragraph-select").value
            ) || 1;

            const alignment =
                card.querySelector(".image-alignment-select").value;

            image.classList.add(
                alignment === "left"
                    ? "article-image-left"
                    : alignment === "right"
                        ? "article-image-right"
                        : "article-image-centered"
            );

            const targetParagraph =
                paragraphElements[
                    Math.min(paragraphNumber - 1, paragraphElements.length - 1)
                ];

            if (targetParagraph) {
                targetParagraph.after(image);
            } else {
                previewArticle.appendChild(image);
            }
        }
    });
}

// ==========================================
// GENERATE NEWSPAPER
// ==========================================

document.getElementById("generateBtn").addEventListener("click", function () {
    if (!headline.value.trim() || !article.value.trim()) {
        alert("Please enter a headline and article content.");
        return;
    }

    releasePreviewImageURLs();
    clearImageSlots();
    previewArticle.innerHTML = "";

    document.getElementById("previewName").textContent =
        newspaperName.value || "THE DAILY NEWS";

    document.getElementById("previewHeadline").textContent =
        headline.value;

    document.getElementById("previewSubheadline").textContent =
        subheadline.value;

    document.getElementById("previewAuthor").textContent =
        "BY " + (author.value || "EDITOR");

    document.getElementById("previewCategory").textContent =
        category.value.toUpperCase();

    document.getElementById("previewDate").textContent =
        date.value || new Date().toLocaleDateString();

    const paragraphs = getParagraphTexts();

    const paragraphElements = paragraphs.map(text => {
        const paragraph = document.createElement("p");
        paragraph.textContent = text;
        previewArticle.appendChild(paragraph);
        return paragraph;
    });

    placeSelectedImages(paragraphElements);

    const contentLayout = document.getElementById("contentLayout");
    const headlineBlock = document.getElementById("headlineBlock");
    const subheadlineBlock = document.getElementById("subheadlineBlock");
    const articleBlock = document.getElementById("articleBlock");

    const headingOrder =
        document.getElementById("headlinePosition").value === "after-subheadline"
            ? [subheadlineBlock, headlineBlock]
            : [headlineBlock, subheadlineBlock];

    const finalOrder =
        document.getElementById("articlePosition").value === "before-headline"
            ? [articleBlock, ...headingOrder]
            : [...headingOrder, articleBlock];

    finalOrder.forEach(block => contentLayout.appendChild(block));

    newspaper.classList.remove("modern", "bold");

    if (template.value === "modern") {
        newspaper.classList.add("modern");
    }

    if (template.value === "bold") {
        newspaper.classList.add("bold");
    }

    newspaperGenerated = true;

    alert("Your newspaper has been generated!");
});

// ==========================================
// WAIT FOR IMAGES
// ==========================================

function waitForImages(container) {
    const imageElements = Array.from(container.querySelectorAll("img"));

    return Promise.all(
        imageElements.map(image => {
            if (image.complete && image.naturalWidth > 0) {
                return Promise.resolve();
            }

            return new Promise(resolve => {
                image.onload = resolve;
                image.onerror = resolve;
            });
        })
    );
}

// ==========================================
// CREATE NEWSPAPER CANVAS
// ==========================================

async function createNewspaperCanvas() {
    if (!newspaperGenerated) {
        alert("Please generate your newspaper first.");
        return null;
    }

    if (typeof html2canvas === "undefined") {
        alert("Image export library did not load. Check your internet connection and refresh.");
        return null;
    }

    await waitForImages(newspaper);

    return await html2canvas(newspaper, {
        scale: 2,
        useCORS: true,
        backgroundColor: "#ffffff",
        logging: false
    });
}

// ==========================================
// DOWNLOAD PNG - FREE
// ==========================================

document.getElementById("downloadPNG").addEventListener("click", async function () {
    try {
        const canvas = await createNewspaperCanvas();

        if (!canvas) return;

        const link = document.createElement("a");
        link.download = "presscraft-newspaper.png";
        link.href = canvas.toDataURL("image/png");

        document.body.appendChild(link);
        link.click();
        link.remove();

    } catch (error) {
        console.error("PNG download error:", error);
        alert("Could not download PNG. Please try again.");
    }
});

// ==========================================
// DOWNLOAD PDF - FREE
// ==========================================

document.getElementById("downloadPDF").addEventListener("click", async function () {
    try {
        const canvas = await createNewspaperCanvas();

        if (!canvas) return;

        if (typeof window.jspdf === "undefined") {
            alert("PDF library did not load. Check your internet connection and refresh.");
            return;
        }

        const imageData = canvas.toDataURL("image/png");

        const { jsPDF } = window.jspdf;

        const pdf = new jsPDF({
            orientation: canvas.width > canvas.height ? "landscape" : "portrait",
            unit: "px",
            format: [canvas.width, canvas.height]
        });

        pdf.addImage(
            imageData,
            "PNG",
            0,
            0,
            canvas.width,
            canvas.height
        );

        pdf.save("presscraft-newspaper.pdf");

    } catch (error) {
        console.error("PDF download error:", error);
        alert("Could not download PDF. Please try again.");
    }
});

// ==========================================
// NEW PROJECT
// ==========================================

document.querySelector(".new-btn").addEventListener("click", function () {
    if (!confirm("Start a new newspaper project?")) return;

    releasePreviewImageURLs();

    document.querySelectorAll(
        ".editor input:not([type=file]), .editor textarea"
    ).forEach(input => {
        input.value = "";
    });

    images.value = "";

    category.selectedIndex = 0;
    template.selectedIndex = 0;

    document.getElementById("headlinePosition").selectedIndex = 0;
    document.getElementById("articlePosition").selectedIndex = 0;

    date.value = new Date().toISOString().split("T")[0];

    imagePlacementControls.innerHTML =
        '<p class="empty-controls">Upload pictures to choose their positions.</p>';

    document.getElementById("previewName").textContent = "YOUR NEWSPAPER";
    document.getElementById("previewHeadline").textContent =
        "Your Headline Will Appear Here";
    document.getElementById("previewSubheadline").textContent =
        "Your subheadline will appear here.";
    document.getElementById("previewAuthor").textContent = "BY AUTHOR NAME";
    document.getElementById("previewCategory").textContent = "GENERAL NEWS";
    document.getElementById("previewDate").textContent = "PUBLICATION DATE";

    previewArticle.innerHTML =
        "<p>Your article content will appear here.</p>";

    clearImageSlots();

    const contentLayout = document.getElementById("contentLayout");

    ["headlineBlock", "subheadlineBlock", "articleBlock"].forEach(id => {
        contentLayout.appendChild(document.getElementById(id));
    });

    newspaper.classList.remove("modern", "bold");

    newspaperGenerated = false;
});

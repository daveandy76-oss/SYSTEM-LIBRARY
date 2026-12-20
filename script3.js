document.getElementById("reserveb").addEventListener("click", function () {
    window.location.href = "RESERVEBOOK.html";
});

document.getElementById("reserveb2").addEventListener("click", function () {
    window.location.href = "RESERVEBOOK2.html";
});

document.getElementById("reserveb3").addEventListener("click", function () {
    window.location.href = "RESERVEBOOK3.html";
});

document.getElementById("viewb").addEventListener("click", function () {
    window.location.href = "VIEWBOOK.html";
});

document.getElementById("viewb2").addEventListener("click", function () {
    window.location.href = "VIEWBOOK2.html";
});

document.getElementById("viewb3").addEventListener("click", function () {
    window.location.href = "VIEWBOOK3.html";
});

document.getElementById("viewb4").addEventListener("click", function () {
    window.location.href = "VIEWBOOK4.html";
});

const searchBox = document.getElementById("searchau");
const classes = document.querySelectorAll(".book-card-item");

searchBox.addEventListener("input", function () {
    const searchText = searchBox.value.toLowerCase().trim();

    classes.forEach(function (item) {
        const className = item.textContent.toLowerCase();

        if (className.includes(searchText)) {
            item.style.display = "block";
        } else {
            item.style.display = "none";
        }
    });
});

const searchBox2 = document.getElementById("searchisbn");
const classes2 = document.querySelectorAll(".book-card-item");

searchBox2.addEventListener("input", function () {
    const search = this.value.trim();

    classes2.forEach(function (item) {
        const classNumber = item.dataset.classNumber;

        if (search === "" || classNumber === search) {
            item.style.display = "block";
        } else {
            item.style.display = "none";
        }
    });
});

const filters = document.querySelectorAll(".filter");
const classes3 = document.querySelectorAll(".book-card-item");

filters.forEach(filter => {
    filter.addEventListener("change", filterClasses);
});

function filterClasses() {
    const selected = [...filters]
        .filter(cb => cb.checked)
        .map(cb => cb.value);

    classes3.forEach(item => {
        if (
            selected.length === 0 ||
            selected.includes(item.dataset.class)
        ) {
            item.style.display = "block";
        } else {
            item.style.display = "none";
        }
    });
}

const radios = document.querySelectorAll('input[name="availability"]');
const classes4 = document.querySelectorAll(".book-card-item");

radios.forEach(radio => {
    radio.addEventListener("change", function () {
        const selected = this.value;

        classes4.forEach(item => {
            if (selected === "all" || item.dataset.av === selected) {
                item.style.display = "block";
            } else {
                item.style.display = "none";
            }
        });
    });
});

const searchMin = document.getElementById("searchmin");
const searchMax = document.getElementById("searchmax");
const classes5 = document.querySelectorAll(".book-card-item");

searchMin.addEventListener("input", filterBooks);
searchMax.addEventListener("input", filterBooks);

function filterBooks() {
    const min = parseFloat(searchMin.value);
    const max = parseFloat(searchMax.value);

    classes5.forEach(function (item) {
        const value = parseFloat(item.dataset.mins);

        const matchesMin = isNaN(min) || value >= min;
        const matchesMax = isNaN(max) || value <= max;

        if (matchesMin && matchesMax) {
            item.style.display = "block";
        } else {
            item.style.display = "none";
        }
    });
}

const sortOption = document.getElementById("sortOption");
const container = document.getElementById("bookContainer");

sortOption.addEventListener("change", sortBooks);

function sortBooks() {
    const books = Array.from(container.querySelectorAll(".book-card-item"));

    switch (sortOption.value) {

        case "recent":
            books.sort((a, b) =>
                Number(b.dataset.rec) - Number(a.dataset.rec)
            );
            break;

        case "az":
            books.sort((a, b) =>
                a.dataset.title.localeCompare(b.dataset.title)
            );
            break;

    }

    books.forEach(book => {
        container.appendChild(book);
    });
}
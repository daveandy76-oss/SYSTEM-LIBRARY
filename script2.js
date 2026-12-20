const input = document.getElementById("searchnow");

input.addEventListener("keydown", function (event) {
    if (event.key === "Enter") {
        window.location.href = "SEARCHRESULT.html";
    }
});

document.getElementById("viewcurrent").addEventListener("click", function () {
    window.location.href = "VIEWBORROW.html";
});

document.getElementById("gorenew").addEventListener("click", function () {
    window.location.href = "RENEWBOOK.html";
});

document.getElementById("goreturn").addEventListener("click", function () {
    window.location.href = "RETURNBOOK.html";
});

document.getElementById("bookrec").addEventListener("click", function () {
    window.location.href = "BOOKINFO.html";
});

document.getElementById("bookrec2").addEventListener("click", function () {
    window.location.href = "BOOKINFO2.html";
});
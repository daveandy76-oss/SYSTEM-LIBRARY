document.getElementById("nextPageBtn").addEventListener("click", function () {
    window.location.href = "SIGN-UP.html";
});

document.getElementById("subb").addEventListener("click", function () {
    let role = document.getElementById("roleInput").value.toLowerCase().trim();

    if (role === "student") {
        window.location.href = "LIBRARYSYSTEM.html";
    } 
    else if (role === "admin") {
        window.location.href = "ADMINSYSTEM.html";
    } 
    else {
        alert("Invalid input! Please enter Student or Admin account.");
    }
});
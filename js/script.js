
let registrations = [];

let menuBtn = document.getElementById("menuBtn");
let navLinks = document.querySelector(".nav-links");

if (menuBtn) {
    menuBtn.addEventListener("click", function() {
        navLinks.classList.toggle("show");
    });
}

let registrationForm = document.getElementById("registrationForm");

if (registrationForm) {
    registrationForm.addEventListener("submit", function(event) {

        event.preventDefault();

        let name = document.getElementById("name").value;
        let email = document.getElementById("email").value;
        let phone = document.getElementById("phone").value;
        let selectedEvent = document.getElementById("event").value;

        let registration = {
            name: name,
            email: email,
            phone: phone,
            event: selectedEvent
        };

        registrations.push(registration);

        console.log(registrations);

        document.getElementById("registrationMessage").textContent =
            "Registration submitted successfully!";

        registrationForm.reset();
    });
}

let contactForm = document.getElementById("contactForm");

if (contactForm) {
    contactForm.addEventListener("submit", function(event) {

        event.preventDefault();

        document.getElementById("contactMessage").textContent =
            "Your message has been submitted successfully!";

        contactForm.reset();
    });
}
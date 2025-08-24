// js/include.js
document.addEventListener("DOMContentLoaded", function() {
    // Function to fetch and insert HTML content
    const includeHTML = (elementId, filePath) => {
        const element = document.getElementById(elementId);
        if (element) {
            fetch(filePath)
                .then(response => {
                    if (!response.ok) {
                        throw new Error('Network response was not ok');
                    }
                    return response.text();
                })
                .then(data => {
                    element.innerHTML = data;
                })
                .catch(error => {
                    console.error(`Error loading ${filePath}:`, error);
                    element.innerHTML = `<p style="color:red;">Failed to load ${elementId}.</p>`;
                });
        }
    };

    // Load header and footer
    includeHTML('header-placeholder', 'header.html');
    includeHTML('footer-placeholder', 'footer.html');
});
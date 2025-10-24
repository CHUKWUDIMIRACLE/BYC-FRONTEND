// indexedDB.html for sec1
function startRotatingText() {
    const words = ['Men', 'Women', 'Kids', 'Yourself'];
    let index = 0;
    const display = document.getElementById('display');
    function rotate() {
        display.textContent = words[index];
        index = (index + 1) % words.length; // loop back
    };
    rotate(); // initialize immediately
    setInterval(rotate, 2000); // change every 2 seconds
};
startRotatingText();


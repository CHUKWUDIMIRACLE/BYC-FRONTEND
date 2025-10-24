





Nav Bar Function
// for navbar search input
  function initNavbarSearch() {
    const navbar = document.querySelector(".navbar");
    if (!navbar) return;
    // Create search input
    const searchInput = document.createElement("input");
    searchInput.id = "searchInput";
    searchInput.placeholder = "Search for products...";
    navbar.appendChild(searchInput);
    // Create dropdown
    const searchResults = document.createElement("ul");
    searchResults.id = "searchResults";
    navbar.appendChild(searchResults);
    // Elements to hide while search is active
    const hideElements = [
        document.querySelector('.abbt'),
        document.querySelector('.abbt '),
        document.querySelector('.navbar-brand') // logo
    ];
    const searchIcon = navbar.querySelector(".fa-search");
    // Toggle search input visibility
    function toggleSearch(show) {
        if (show) {
            searchInput.style.display = "inline-block";
            // Calculate total width of elements to hide
            let totalWidth = 0;
            hideElements.forEach(el => {
                if (el) {
                    totalWidth += el.getBoundingClientRect().width + 75;
                    el.classList.add("hide");
                }
            });
            searchInput.style.width = totalWidth + "px";
            // Position input at the left of the first hidden element
            if (hideElements[2]) { // logo
                const rect = hideElements[2].getBoundingClientRect();
                searchInput.style.left = rect.left + "560px";
            }
            searchResults.style.width = totalWidth + "700px";
            searchInput.focus();
        } else {
            searchInput.style.display = "none";
            searchResults.style.display = "none";
            hideElements.forEach(el => el?.classList.remove("hide"));
        }
    }
    // Fetch products from API
    let productsCache = [];
    async function fetchProducts() {
        try {
            const res = await fetch("http://localhost:3001/byc/document/api/products");
            const data = await res.json();
            return data; // array of products with `name` field
        } catch (err) {
            console.error(err);
            return [];
        }
    }
    // Input typing event
    searchInput.addEventListener("input", async () => {
        const query = searchInput.value.toLowerCase().trim();
        if (!query) {
            searchResults.style.display = "none";
            return;
        }
        if (!productsCache.length) {
            productsCache = await fetchProducts();
        }
        const matches = productsCache.filter(p => p.name.toLowerCase().includes(query));
        searchResults.innerHTML = matches.length
            ? matches.map(p => `<li data-name="${p.name}">${p.name}</li>`).join("")
            : "<li>No product found</li>";
        searchResults.style.display = "block";
    });
    // Click on dropdown item
    searchResults.addEventListener("click", e => {
        if (e.target.tagName === "LI" && e.target.textContent !== "No product found") {
            localStorage.setItem("searchQuery", e.target.dataset.name);
            window.location.href = "./allProducts.html";
            toggleSearch(false);
        }
    });
    // Enter key behavior
    searchInput.addEventListener("keydown", e => {
        if (e.key === "Enter") {
            const query = searchInput.value.trim();
            if (query) {
                localStorage.setItem("searchQuery", query);
                window.location.href = "./allProducts.html";
            }
            toggleSearch(false);
        }
    });
    // Click outside to close
    document.addEventListener("click", e => {
        if (!searchInput.contains(e.target) && !searchIcon.parentElement.contains(e.target)) {
            toggleSearch(false);
        }
    });
    // Click search icon (fix: prevent <a> default)
    searchIcon.parentElement.addEventListener("click", e => {
        e.preventDefault(); // prevent page jump
        toggleSearch(true);
    });
  }
  // Initialize after DOM is ready
  document.addEventListener("DOMContentLoaded", () => {
    setupTabs();
    initNavbarSearch();
  });
8:06
Nav Bar Css
#searchInput {
    display: none;
    position: absolute;
    top:20%;
    /* transform: translateY(-60%); */
    left: 540px !important;
    height: 35px;
    padding: 5px 10px;
    z-index: 20;
    box-sizing: border-box;
    border: none;
    border-bottom: 2px solid ;
    outline: none;
}
/* Dropdown results */
#searchResults {
    display: none;
    position: absolute;
    top: 65px;
    left: 560px;
    background: white;
    border-top: none;
    border-bottom: 2px solid #ccc;
    max-height: 250px;
    overflow-y: auto;
    list-style: none;
    padding: 0;
    margin: 0;
    z-index: 20;
}
#searchResults li {
    padding: 8px 10px;
    cursor: pointer;
}
#searchResults li:hover {
    background: #F0F0F0;
}
/* Hide navbar elements */
.nav-item .hide, .navbar-brand .hide {
    display: none !important;
}





async function placeOrder(event) {
    event.preventDefault();
    const paymentOption = document.querySelector('input[name="paymentOption"]:checked')?.value;
    if (!paymentOption) {
        Swal.fire("Error", "Please select a payment method.", "warning");
        return;
    }
    const finalCart = JSON.parse(localStorage.getItem("finalCart")) || [];
    const customerId = localStorage.getItem("customerId");
    if (!customerId) {
        Swal.fire("Error", "Please login or register before placing an order.", "error");
        return;
    }
    if (finalCart.length === 0) {
        Swal.fire("Error", "Your cart is empty!", "warning");
        return;
    }
    try {
        // Fetch product details
        const productIds = finalCart.map(item => item.id);
        const productsResponse = await fetch(`http://localhost:3001/byc/document/api/products?ids=${productIds.join(",")}`);
        const products = await productsResponse.json();
        const payloadCart = finalCart.map(item => {
            const product = products.find(p => p._id === item.id);
            if (!product) throw new Error(`Product not found: ${item.id}`);
            return {
                productId: product._id,
                name: product.name,
                image: product.image,
                price: product.price,
                productNumber: product.productNumber || "",
                quantity: item.quantity,
                subTotal: product.price * item.quantity,
                size: Array.isArray(item.size) ? item.size : [item.size || ""],
                color: Array.isArray(item.color) ? item.color : [item.color || ""]
            };
        });
        const customerSnapshot = {
            name: localStorage.getItem("customerName"),
            email: localStorage.getItem("customerEmail"),
            phone: localStorage.getItem("customerPhone"),
            country: localStorage.getItem("customerCountry"),
            state: localStorage.getItem("customerState"),
            address: localStorage.getItem("customerAddress"),
            city: localStorage.getItem("customerCity"),
            company: localStorage.getItem("customerCompany") || ""
        };
        // Create order in backend
        const createResponse = await fetch("http://localhost:3001/byc/document/api/orders/create", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
                customerId,
                customerSnapshot,
                items: payloadCart
            })
        });
        const createData = await createResponse.json();
        if (!createResponse.ok) {
            Swal.fire("Error", "Error placing order: " + createData.message, "error");
            return;
        }
        // :white_check_mark: Handle Paystack
        if (paymentOption === "paystack") {
            const paystackResponse = await fetch("https://api.paystack.co/transaction/initialize", {
                method: "POST",
                headers: {
                    "Authorization": "Bearer sk_test_e9edecb4161f6883e436ae3621811c170fed2efd",
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({
                    email: localStorage.getItem("customerEmail"),
                    amount: 5000, // test amount
                    callback_url: "http://127.0.0.1:5500/order-callback.html", // :white_check_mark: frontend page
                    metadata: { orderId: createData.orderId }
                })
            });
            const paystackData = await paystackResponse.json();
            if (!paystackResponse.ok || !paystackData.data?.authorization_url) {
                Swal.fire("Error", "Error initializing payment.", "error");
                return;
            }
            // Redirect to Paystack checkout
            window.location.href = paystackData.data.authorization_url;
        // :white_check_mark: Handle Cash on Delivery
        } else if (paymentOption === "cod") {
            Swal.fire("Success", "Order placed successfully with Cash on Delivery.", "success")
                .then(() => {
                    // Clear localStorage and notify other tabs
                    localStorage.removeItem("finalCart");
                    localStorage.removeItem("cart");
                    localStorage.setItem("cartCleared", Date.now());
                    // Redirect to success page
                    window.location.href = "order-success.html";
                });
        }
    } catch (err) {
        console.error(err);
        Swal.fire("Error", "Something went wrong while placing your order: " + err.message, "error");
    }
}







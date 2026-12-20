// Set your deployed Web App URL here after you deploy your Google Apps Script
<<<<<<< HEAD
const API_URL = "https://script.google.com/macros/s/AKfycbwsT7yWwrh20W25pU3DZ5-wGbiyr200hFlYdAQ4xbVyXNjRntPCixvi6u5YkrU5N4Q/exec";
=======
const API_URL = "https://script.google.com/macros/s/AKfycbyXJafnHNXsO5Cdm8jdO_YY6CR3zPRcYnTWS-x5ppu9Lq-qMr6y7ki4mrziQLCY1ekw/exec";
>>>>>>> source/main

// Products loaded dynamically from Google Spreadsheet
let products = [];
let isProductsLoaded = false;

// Helper to convert Google Drive sharing links, Dropbox links, etc. into direct embeddable image URLs
function formatProductImageUrl(url) {
    if (!url || typeof url !== 'string') return "assets/images/prod-oud-royal.jpg";
    let trimmed = url.trim();
    if (!trimmed) return "assets/images/prod-oud-royal.jpg";

    // Extract Google Drive ID if present
    const driveMatch = trimmed.match(/\/file\/d\/([a-zA-Z0-9_-]+)/) || 
                       trimmed.match(/[?&]id=([a-zA-Z0-9_-]+)/) ||
                       trimmed.match(/drive\.usercontent\.google\.com\/download\?id=([a-zA-Z0-9_-]+)/) ||
                       trimmed.match(/lh3\.googleusercontent\.com\/d\/([a-zA-Z0-9_-]+)/);

    if (driveMatch && driveMatch[1]) {
        // drive.google.com/thumbnail provides reliable embedded image serving without cross-origin blocks
        return `https://drive.google.com/thumbnail?id=${driveMatch[1]}&sz=w1000`;
    }

    // Handle Dropbox links
    if (trimmed.includes("dropbox.com")) {
        return trimmed.replace("dl=0", "raw=1").replace("www.dropbox.com", "dl.dropboxusercontent.com");
    }

    return trimmed;
}

// Fetch products from Google Sheets API
async function loadProducts() {
    if (isProductsLoaded) return products;

    try {
        const fetchPromise = fetch(`${API_URL}?t=${Date.now()}`);
        const timeoutPromise = new Promise((_, reject) => 
            setTimeout(() => reject(new Error("Products fetch timeout")), 6000)
        );

        const response = await Promise.race([fetchPromise, timeoutPromise]);
        const json = await response.json();
        if (json.status === "success" && Array.isArray(json.data) && json.data.length > 0) {
            // Process and format image URLs for all items fetched from Google Sheet
            const fetchedList = json.data.map(item => {
                if (item.imageUrl) {
                    item.imageUrl = formatProductImageUrl(item.imageUrl);
                } else {
                    item.imageUrl = "assets/images/prod-oud-royal.jpg";
                }

                // Parse and format gallery images from item.images or item.imageUrl
                let rawList = [];
                if (Array.isArray(item.images) && item.images.length > 0) {
                    rawList = item.images;
                } else if (typeof item.images === 'string' && item.images.trim()) {
                    rawList = item.images.split(/[\n,;]+/);
                } else if (typeof item.imageUrl === 'string' && item.imageUrl.trim()) {
                    // Split in case multiple URLs are passed directly in Image_URL
                    rawList = item.imageUrl.split(/[\n,;]+/);
                }

                const cleanList = rawList.map(u => String(u).trim()).filter(Boolean).map(formatProductImageUrl);
                item.images = cleanList.length > 0 ? cleanList : [item.imageUrl];
                if (cleanList.length > 0) {
                    item.imageUrl = cleanList[0];
                }

                return item;
            });

            // Use only the products from the spreadsheet
            products = fetchedList;
            isProductsLoaded = true;
            return products;
        }
    } catch (e) {
        console.warn("Error loading products from spreadsheet:", e);
    }

    isProductsLoaded = true;
    return products;
}

// Helper to get product by ID with resilient matching (handles number/string, underscore vs dash, name match)
function getProductById(id) {
    if (id === undefined || id === null || id === "") return null;
    const strId = String(id).trim().toLowerCase();
    const cleanId = strId.replace(/_/g, '-');

    const searchPool = (products && products.length > 0) ? products : [];
    const found = searchPool.find(p => {
        if (!p) return false;
        const pId = String(p.id || '').trim().toLowerCase();
        const pCleanId = pId.replace(/_/g, '-');
        const pName = String(p.name || '').trim().toLowerCase();
        return pId === strId || pCleanId === cleanId || pName === strId || pName === cleanId;
    });

    return found || null;
}

// Helper to get variation details
function getProductVariation(productId, variationId) {
    const product = getProductById(productId);
    if (!product || !product.variations || product.variations.length === 0) {
<<<<<<< HEAD
        return { id: variationId || "3ml", name: variationId || "3ml", price: 399 };
=======
        return null;
>>>>>>> source/main
    }
    
    if (!variationId) return product.variations[0];
    
    const vStr = String(variationId).trim().toLowerCase();
    const found = product.variations.find(v => 
        String(v.id || '').trim().toLowerCase() === vStr || 
        String(v.name || '').trim().toLowerCase() === vStr
    );
    
    return found || product.variations[0];
}
<<<<<<< HEAD
=======

// Calculate tiered line total for a variation and quantity (max 20)
// qty 1 -> single price, qty 2 -> price2Combo, qty 3 -> price3Combo, qty 4..20 -> (price3Combo / 3) * qty
function getTieredLineTotal(variation, qty) {
    const safeQty = Math.min(20, Math.max(1, parseInt(qty, 10) || 1));
    const singlePrice = (variation && typeof variation.price === 'number' && !isNaN(variation.price)) ? variation.price : 399;
    const p2 = (variation && typeof variation.price2Combo === 'number' && !isNaN(variation.price2Combo)) ? variation.price2Combo : null;
    const p3 = (variation && typeof variation.price3Combo === 'number' && !isNaN(variation.price3Combo)) ? variation.price3Combo : null;

    if (safeQty === 1) return singlePrice;
    if (safeQty === 2) return p2 !== null ? p2 : singlePrice * 2;
    if (safeQty === 3) return p3 !== null ? p3 : singlePrice * 3;
    if (p3 !== null) return Math.round((p3 / 3) * safeQty);
    return singlePrice * safeQty;
}
>>>>>>> source/main

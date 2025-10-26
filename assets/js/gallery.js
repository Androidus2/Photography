// assets/js/gallery.js
async function fetchManifest(path) {
    try {
        const res = await fetch(path);
        if (!res.ok) throw new Error('Manifest not found: ' + path);
        return await res.json();
    } catch (e) {
        console.error(e);
        return [];
    }
}
function createCard(item) {
    const a = document.createElement('a');
    a.href = item.full || item.url;
    a.className = 'block overflow-hidden rounded-sm group aspect-square';
    a.dataset.full = item.full || item.url;
    a.dataset.caption = item.caption || '';
    const img = document.createElement('img');
    img.loading = 'lazy';
    img.alt = item.caption || '';
    img.className = 'w-full h-full object-cover block transition-transform group-hover:scale-105';
    img.src = item.thumb;
    a.appendChild(img);
    return a;
}
async function loadGallery(manifestPath, targetId, options = {}) {
    const photos = await fetchManifest(manifestPath);
    const target = document.getElementById(targetId);
    if (!target) return;
    const list = options.featured ? photos.slice(0, options.featuredCount ||
        6) : photos;
    list.forEach((p, i) => {
        const node = createCard(p);
        node.tabIndex = 0;
        node.addEventListener('click', (e) => {
            e.preventDefault();
            openLightbox(list, i);
        });
        node.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault();
                openLightbox(list, i);
            }
        });
        target.appendChild(node);
    });
}
// Lightbox
let currentIndex = 0;
let currentList = [];
function openLightbox(list, index) {
    currentList = list;
    currentIndex = index;
    const lb = document.getElementById('lightbox');
    const lbImg = document.getElementById('lb-img');
    const lbCaption = document.getElementById('lb-caption');
    if (!lb || !lbImg) return;
    const item = list[index];
    // show low-res placeholder first (if provided) then swap to full
    lbImg.src = item.thumb || '';
    lbImg.dataset.src = item.full || item.url || '';
    lbCaption.textContent = item.caption || '';
    lb.classList.remove('hidden');
    lb.classList.add('flex');
    document.body.style.overflow = 'hidden';
    // load full-res image
    const fullUrl = lbImg.dataset.src;
    if (fullUrl) {
        const hi = new Image();
        hi.src = fullUrl;
        hi.onload = () => {
            // Replace image src with the loaded high-res
            lbImg.src = fullUrl;
        };
    }
}
function closeLightbox() {
    const lb = document.getElementById('lightbox');
    const lbImg = document.getElementById('lb-img');
    if (!lb) return;
    lb.classList.remove('flex');
    lb.classList.add('hidden');
    document.body.style.overflow = '';
    // remove heavy src to free memory
    if (lbImg) lbImg.src = '';
}
function showPrev() {
    if (currentIndex > 0) openLightbox(currentList, currentIndex - 1);
}
function showNext() {
    if (currentIndex < currentList.length - 1) openLightbox(currentList,
        currentIndex + 1);
}
// global events
document.addEventListener('click', (e) => {
    const lb = document.getElementById('lightbox');
    if (!lb) return;
    if (e.target.id === 'lb-close' || e.target === lb) closeLightbox();
});
document.addEventListener('keydown', (e) => {
    const lb = document.getElementById('lightbox');
    if (!lb || lb.classList.contains('hidden')) return;
    if (e.key === 'Escape') closeLightbox();
    if (e.key === 'ArrowLeft') showPrev();
    if (e.key === 'ArrowRight') showNext();
});
// initialize per-page based on path
(function init() {
    const path = location.pathname;
    if (path.endsWith('/') || path.endsWith('index.html')) {
        // homepage: featured from each category (adjust paths as you add categories)
        loadGallery('assets/images/portraits/photos.json', 'featured-grid', {
            featured: true, featuredCount: 6
        });
        // optionally show a few from other categories too
        loadGallery('assets/images/abstract/photos.json', 'featured-grid-2', {
            featured: true, featuredCount: 3
        });
    } else if (path.includes('portraits')) {
        loadGallery('assets/images/portraits/photos.json', 'gallery');
    } else if (path.includes('abstract')) {
        loadGallery('assets/images/abstract/photos.json', 'gallery');
    } else if (path.includes('fineart')) {
        loadGallery('assets/images/fineart/photos.json', 'gallery');
    }
})();

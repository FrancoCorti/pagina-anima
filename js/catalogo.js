const menuToggleButton = document.querySelector('.menu-toggle');
const navLinks = document.querySelector('.nav-links');
const navItems = document.querySelectorAll('.nav-links a');
const currentYearElement = document.getElementById('currentYear');

const catalogGridElement = document.getElementById('catalogProductGrid');
const resultsCountElement = document.getElementById('resultsCount');
const searchInputElement = document.getElementById('filterSearch');
const categorySelectElement = document.getElementById('filterCategory');
const minPriceInputElement = document.getElementById('filterMinPrice');
const maxPriceInputElement = document.getElementById('filterMaxPrice');
const sortSelectElement = document.getElementById('filterSort');
const clearFiltersButton = document.getElementById('clearFilters');

const catalogService = window.VeronaCatalogService;

let allProducts = [];

function initializeProgressiveImages() {
	const images = document.querySelectorAll('.product-image img[data-progressive="true"]');

	images.forEach((imageElement) => {
		const imageContainer = imageElement.closest('.product-image');
		const placeholderElement = imageContainer?.querySelector('.image-placeholder');
		const fullImageUrl = imageElement.dataset.full || '';
		const fallbackUrl = imageElement.dataset.fallback || '';
		let stage = 'preview';

		const showLoadedState = () => {
			imageElement.classList.add('is-loaded');
			placeholderElement?.classList.add('is-hidden');
		};

		const showUnavailableState = () => {
			if (!imageContainer) {
				return;
			}

			imageContainer.textContent = 'Imagen del producto';
		};

		const requestFullImage = () => {
			if (!fullImageUrl || fullImageUrl === imageElement.src) {
				showLoadedState();
				return;
			}

			const fullImage = new Image();
			fullImage.onload = () => {
				stage = 'full';
				imageElement.src = fullImageUrl;
			};

			fullImage.onerror = () => {
				if (fallbackUrl && fallbackUrl !== imageElement.src) {
					stage = 'fallback';
					imageElement.src = fallbackUrl;
					imageElement.dataset.fallback = '';
					return;
				}

				showLoadedState();
			};

			fullImage.src = fullImageUrl;
		};

		imageElement.addEventListener('load', () => {
			if (stage === 'preview') {
				requestFullImage();
				return;
			}

			showLoadedState();
		});

		imageElement.addEventListener('error', () => {
			if (fallbackUrl && imageElement.src !== fallbackUrl) {
				stage = 'fallback';
				imageElement.src = fallbackUrl;
				imageElement.dataset.fallback = '';
				return;
			}

			showUnavailableState();
		});

		if (imageElement.complete) {
			if (stage === 'preview') {
				requestFullImage();
			} else {
				showLoadedState();
			}
		}
	});
}

function renderCatalogMessage(message) {
	if (!catalogGridElement) {
		return;
	}

	catalogGridElement.innerHTML = `<p class="catalog-empty">${message}</p>`;
	if (resultsCountElement) {
		resultsCountElement.textContent = '';
	}
}

function renderProducts(products) {
	if (!catalogGridElement || !catalogService) {
		return;
	}

	if (!products.length) {
		catalogGridElement.innerHTML = '<p class="catalog-empty">No encontramos carteras con esos filtros.</p>';
		if (resultsCountElement) {
			resultsCountElement.textContent = '0 resultados';
		}
		return;
	}

	const productCards = products.map((product) => {
		const fallbackImageUrl = catalogService.getImageFallbackUrl(product.image);
		const previewImageUrl = catalogService.getImagePreviewUrl(product.image);
		const imageContent = product.image
			? `<span class="image-placeholder">Cargando imagen</span><img class="product-image-el" src="${previewImageUrl}" alt="${product.imageAlt}" loading="lazy" data-progressive="true" data-full="${product.image}" data-fallback="${fallbackImageUrl}">`
			: '<span>Imagen del producto</span>';

		return `
			<article class="product-card">
				<div class="product-image">${imageContent}</div>
				<div class="product-info">
					<h3>${product.name}</h3>
					<p class="product-meta">${product.meta}</p>
					<p class="product-meta product-category">${product.category}</p>
					<p class="product-price">${catalogService.formatPrice(product.price)}</p>
					<a class="btn-product" href="${catalogService.createWhatsappLink(product.name)}" target="_blank" rel="noopener">Consultar por WhatsApp</a>
				</div>
			</article>
		`;
	});

	catalogGridElement.innerHTML = productCards.join('');
	if (resultsCountElement) {
		const resultsLabel = products.length === 1 ? 'resultado' : 'resultados';
		resultsCountElement.textContent = `${products.length} ${resultsLabel}`;
	}
	initializeProgressiveImages();
}

function populateCategoryOptions(products) {
	if (!categorySelectElement || !catalogService) {
		return;
	}

	const uniqueCategories = [...new Set(products.map((product) => catalogService.normalizeCategory(product.category)))].sort((a, b) => a.localeCompare(b));

	const currentValue = categorySelectElement.value;
	const options = ['<option value="">Todas</option>'];
	uniqueCategories.forEach((category) => {
		options.push(`<option value="${category}">${category}</option>`);
	});

	categorySelectElement.innerHTML = options.join('');
	if (uniqueCategories.includes(currentValue)) {
		categorySelectElement.value = currentValue;
	}
}

function getFilterState() {
	const searchTerm = String(searchInputElement?.value || '').trim().toLowerCase();
	const category = String(categorySelectElement?.value || '').trim();
	const minPrice = Number(minPriceInputElement?.value || 0);
	const maxPrice = Number(maxPriceInputElement?.value || 0);
	const sortBy = String(sortSelectElement?.value || 'relevance');

	return {
		searchTerm,
		category,
		minPrice: Number.isFinite(minPrice) ? minPrice : 0,
		maxPrice: Number.isFinite(maxPrice) ? maxPrice : 0,
		sortBy
	};
}

function applyFilters() {
	const { searchTerm, category, minPrice, maxPrice, sortBy } = getFilterState();

	let filteredProducts = [...allProducts].filter((product) => {
		const searchableText = `${product.name} ${product.meta} ${product.category}`.toLowerCase();
		const matchesSearch = !searchTerm || searchableText.includes(searchTerm);
		const matchesCategory = !category || product.category === category;
		const matchesMinPrice = !minPrice || product.price >= minPrice;
		const matchesMaxPrice = !maxPrice || product.price <= maxPrice;

		return matchesSearch && matchesCategory && matchesMinPrice && matchesMaxPrice;
	});

	switch (sortBy) {
		case 'price-asc':
			filteredProducts.sort((a, b) => a.price - b.price);
			break;
		case 'price-desc':
			filteredProducts.sort((a, b) => b.price - a.price);
			break;
		case 'name-asc':
			filteredProducts.sort((a, b) => a.name.localeCompare(b.name));
			break;
		default:
			break;
	}

	renderProducts(filteredProducts);
}

function bindFilterEvents() {
	const filterElements = [
		searchInputElement,
		categorySelectElement,
		minPriceInputElement,
		maxPriceInputElement,
		sortSelectElement
	];

	filterElements.forEach((element) => {
		if (!element) {
			return;
		}

		element.addEventListener('input', applyFilters);
		element.addEventListener('change', applyFilters);
	});

	if (clearFiltersButton) {
		clearFiltersButton.addEventListener('click', () => {
			if (searchInputElement) searchInputElement.value = '';
			if (categorySelectElement) categorySelectElement.value = '';
			if (minPriceInputElement) minPriceInputElement.value = '';
			if (maxPriceInputElement) maxPriceInputElement.value = '';
			if (sortSelectElement) sortSelectElement.value = 'relevance';
			applyFilters();
		});
	}
}

async function initializeCatalogPage() {
	if (!catalogService) {
		renderCatalogMessage('No se pudo inicializar el catálogo.');
		return;
	}

	renderCatalogMessage('Cargando catálogo...');

	try {
		allProducts = await catalogService.loadProductsFromGoogleSheets();
	} catch {
		allProducts = catalogService.localProducts;
	}

	populateCategoryOptions(allProducts);
	bindFilterEvents();
	applyFilters();
}

initializeCatalogPage();

if (currentYearElement) {
	currentYearElement.textContent = new Date().getFullYear();
}

if (menuToggleButton && navLinks) {
	menuToggleButton.addEventListener('click', () => {
		const isOpen = navLinks.classList.toggle('is-open');
		menuToggleButton.setAttribute('aria-expanded', String(isOpen));
	});

	navItems.forEach((item) => {
		item.addEventListener('click', () => {
			navLinks.classList.remove('is-open');
			menuToggleButton.setAttribute('aria-expanded', 'false');
		});
	});
}

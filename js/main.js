const menuToggleButton = document.querySelector('.menu-toggle');
const navLinks = document.querySelector('.nav-links');
const navItems = document.querySelectorAll('.nav-links a');
const currentYearElement = document.getElementById('currentYear');
const productGridElement = document.getElementById('productGrid');
const benefitCards = document.querySelectorAll('#beneficios .benefit-card');
const testimonialCards = document.querySelectorAll('#opiniones .testimonial-card');

const catalogService = window.VeronaCatalogService;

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

function renderProducts(products) {
	if (!productGridElement || !catalogService) {
		return;
	}

	if (!products.length) {
		productGridElement.innerHTML = '<p class="catalog-empty">No hay productos disponibles por el momento.</p>';
		return;
	}

	const featuredProducts = products.slice(0, 6);

	const productCards = featuredProducts.map((product, index) => {
		const fallbackImageUrl = catalogService.getImageFallbackUrl(product.image);
		const previewImageUrl = catalogService.getImagePreviewUrl(product.image);
		const category = catalogService.normalizeCategory(product.category);
		const badgeContent = index < 3 ? '<span class="product-badge">Destacado</span>' : '';
		const imageContent = product.image
			? `<span class="image-placeholder">Cargando imagen</span><img class="product-image-el" src="${previewImageUrl}" alt="${product.imageAlt}" loading="lazy" data-progressive="true" data-full="${product.image}" data-fallback="${fallbackImageUrl}">`
			: '<span>Imagen del producto</span>';

		return `
			<article class="product-card">
				<div class="product-image">
					${badgeContent}
					${imageContent}
				</div>
				<div class="product-info">
					<h3>${product.name}</h3>
					<p class="product-meta">${product.meta}</p>
					<p class="product-meta product-category">${category}</p>
					<p class="product-price">${catalogService.formatPrice(product.price)}</p>
					<a class="btn-product" href="${catalogService.createWhatsappLink(product.name)}" target="_blank" rel="noopener" data-product="${product.name}">Consultar por WhatsApp</a>
				</div>
			</article>
		`;
	});

	productGridElement.innerHTML = productCards.join('');
	initializeProgressiveImages();
}

function renderCatalogMessage(message) {
	if (!productGridElement) {
		return;
	}

	productGridElement.innerHTML = `<p class="catalog-empty">${message}</p>`;
}

async function initializeCatalog() {
	if (!catalogService) {
		renderCatalogMessage('No se pudo inicializar el catálogo.');
		return;
	}

	renderCatalogMessage('Cargando catálogo...');

	try {
		const products = await catalogService.loadProductsFromGoogleSheets();
		renderProducts(products);
	} catch {
		renderProducts(catalogService.localProducts);
	}
}

function initializeScrollReveal(cards, baseDelay = 0) {
	if (!cards.length) {
		return;
	}

	cards.forEach((card, index) => {
		card.classList.add('reveal-on-scroll');
		card.style.transitionDelay = `${baseDelay + index * 80}ms`;
	});

	if (!('IntersectionObserver' in window)) {
		cards.forEach((card) => card.classList.add('is-visible'));
		return;
	}

	const observer = new IntersectionObserver(
		(entries) => {
			entries.forEach((entry) => {
				if (!entry.isIntersecting) {
					return;
				}

				entry.target.classList.add('is-visible');
				observer.unobserve(entry.target);
			});
		},
		{
			threshold: 0.2,
			rootMargin: '0px 0px -20px 0px'
		}
	);

	cards.forEach((card) => observer.observe(card));
}

function initializeSectionAnimations() {
	initializeScrollReveal(benefitCards);
	initializeScrollReveal(testimonialCards, 80);
}

initializeCatalog();
initializeSectionAnimations();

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

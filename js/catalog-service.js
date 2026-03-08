const WHATSAPP_NUMBER = '5491136992008';
const GOOGLE_SHEET_ID = '1qFnao24x1XRBXTmVG47bl1HNWJj3OIHe5cF8L9dPoR0';
const GOOGLE_SHEET_NAME = 'Productos Somos Verona';

const localProducts = [
	{
		id: 'p-1',
		name: 'Verona City Mini',
		meta: 'Eco cuero · Negro, beige y suela',
		price: 42900,
		image: '',
		imageAlt: 'Cartera Verona City Mini',
		category: 'Bandolera'
	},
	{
		id: 'p-2',
		name: 'Roma Clásica',
		meta: 'Cuero sintético premium · Chocolate',
		price: 58500,
		image: '',
		imageAlt: 'Cartera Roma Clásica',
		category: 'Cartera'
	},
	{
		id: 'p-3',
		name: 'Milano Tote',
		meta: 'Tote bag amplia · Marfil y nude',
		price: 63000,
		image: '',
		imageAlt: 'Cartera Milano Tote',
		category: 'Tote'
	},
	{
		id: 'p-4',
		name: 'Amalfi Crossbody',
		meta: 'Bandolera liviana · Rosa y visón',
		price: 39800,
		image: '',
		imageAlt: 'Cartera Amalfi Crossbody',
		category: 'Bandolera'
	},
	{
		id: 'p-5',
		name: 'Venezia Luxe',
		meta: 'Acabado texturado · Negro total',
		price: 71900,
		image: '',
		imageAlt: 'Cartera Venezia Luxe',
		category: 'Premium'
	},
	{
		id: 'p-6',
		name: 'Torino Everyday',
		meta: 'Uso diario · Gris humo y camel',
		price: 47200,
		image: '',
		imageAlt: 'Cartera Torino Everyday',
		category: 'Cartera'
	}
];

function getGoogleSheetUrl() {
	return `https://docs.google.com/spreadsheets/d/${GOOGLE_SHEET_ID}/gviz/tq?sheet=${encodeURIComponent(GOOGLE_SHEET_NAME)}&tqx=out:json`;
}

function parsePrice(value) {
	if (typeof value === 'number') {
		return value;
	}

	if (typeof value !== 'string') {
		return 0;
	}

	const normalized = value.replace(/\./g, '').replace(',', '.').replace(/[^\d.-]/g, '');
	const parsed = Number(normalized);
	return Number.isFinite(parsed) ? parsed : 0;
}

function parseGoogleSheetsResponse(rawText) {
	const startIndex = rawText.indexOf('{');
	const endIndex = rawText.lastIndexOf('}');

	if (startIndex === -1 || endIndex === -1) {
		throw new Error('Respuesta inválida de Google Sheets');
	}

	return JSON.parse(rawText.slice(startIndex, endIndex + 1));
}

function getCellValue(cell) {
	if (!cell) {
		return '';
	}

	if (typeof cell.f === 'string' && cell.f.trim()) {
		return cell.f.trim();
	}

	if (typeof cell.v === 'string') {
		return cell.v.trim();
	}

	if (typeof cell.v === 'number') {
		return cell.v;
	}

	if (typeof cell.v === 'boolean') {
		return cell.v;
	}

	return '';
}

function extractDriveFileId(url) {
	const value = String(url || '').trim();
	if (!value) {
		return '';
	}

	const filePathMatch = value.match(/\/file\/d\/([a-zA-Z0-9_-]+)/);
	if (filePathMatch?.[1]) {
		return filePathMatch[1];
	}

	const idParamMatch = value.match(/[?&]id=([a-zA-Z0-9_-]+)/);
	if (idParamMatch?.[1]) {
		return idParamMatch[1];
	}

	return '';
}

function buildDriveThumbnailUrl(fileId) {
	return `https://drive.google.com/thumbnail?id=${fileId}&sz=w1200`;
}

function buildDrivePreviewUrl(fileId) {
	return `https://drive.google.com/thumbnail?id=${fileId}&sz=w420`;
}

function buildDriveDirectUrl(fileId) {
	return `https://drive.google.com/uc?export=view&id=${fileId}`;
}

function normalizeImageUrl(rawUrl) {
	let url = String(rawUrl || '').trim();
	if (!url) {
		return '';
	}

	const imageFormulaMatch = url.match(/^=\s*IMAGE\s*\(\s*"([^"]+)"\s*\)\s*$/i);
	if (imageFormulaMatch?.[1]) {
		url = imageFormulaMatch[1].trim();
	}

	if ((url.startsWith('"') && url.endsWith('"')) || (url.startsWith('\'') && url.endsWith('\''))) {
		url = url.slice(1, -1).trim();
	}

	const driveFileId = extractDriveFileId(url);
	if (driveFileId) {
		return buildDriveDirectUrl(driveFileId);
	}

	return url;
}

function getImageFallbackUrl(imageUrl) {
	const driveFileId = extractDriveFileId(imageUrl);
	if (!driveFileId) {
		return '';
	}

	return buildDriveThumbnailUrl(driveFileId);
}

function getImagePreviewUrl(imageUrl) {
	const driveFileId = extractDriveFileId(imageUrl);
	if (!driveFileId) {
		return imageUrl;
	}

	return buildDrivePreviewUrl(driveFileId);
}

function formatPrice(price) {
	return `$${new Intl.NumberFormat('es-AR').format(price)}`;
}

function createWhatsappLink(productName) {
	const text = encodeURIComponent(`Hola Pia Carosi, quiero consultar por el vestido ${productName}`);
	return `https://wa.me/${WHATSAPP_NUMBER}?text=${text}`;
}

function normalizeCategory(value) {
	const category = String(value || '').trim();
	return category || 'Sin categoría';
}

function normalizeSheetRow(rowObject, index) {
	const name = String(rowObject.nombre || rowObject.name || '').trim();
	if (!name) {
		return null;
	}

	const activeValue = String(rowObject.activo || rowObject.active || 'true').toLowerCase();
	const isActive = !['false', '0', 'no'].includes(activeValue);
	if (!isActive) {
		return null;
	}

	const description = String(rowObject.descripcion || rowObject.meta || '').trim();
	const image = normalizeImageUrl(rowObject.imagen || rowObject.image || '');
	const priceRaw = rowObject.precio ?? rowObject.price ?? 0;
	const price = parsePrice(priceRaw);
	const category = normalizeCategory(rowObject.categoria || rowObject.category || '');

	return {
		id: rowObject.id || `p-${index + 1}`,
		name,
		meta: description || 'Consultá por colores y disponibilidad',
		price,
		image,
		imageAlt: `Cartera ${name}`,
		category
	};
}

async function loadProductsFromGoogleSheets() {
	if (!GOOGLE_SHEET_ID || GOOGLE_SHEET_ID === 'REEMPLAZAR_CON_EL_ID_DE_TU_SHEET') {
		return localProducts;
	}

	const response = await fetch(getGoogleSheetUrl());
	if (!response.ok) {
		throw new Error('No se pudo leer Google Sheets');
	}

	const rawText = await response.text();
	const parsedData = parseGoogleSheetsResponse(rawText);
	const columns = parsedData.table.cols.map((col) => String(col.label || '').trim().toLowerCase());
	const rows = parsedData.table.rows || [];

	const mappedProducts = rows
		.map((row, rowIndex) => {
			const rowObject = {};
			columns.forEach((columnName, columnIndex) => {
				if (!columnName) {
					return;
				}
				rowObject[columnName] = getCellValue(row.c[columnIndex]);
			});

			return normalizeSheetRow(rowObject, rowIndex);
		})
		.filter(Boolean);

	return mappedProducts.length ? mappedProducts : localProducts;
}

window.VeronaCatalogService = {
	WHATSAPP_NUMBER,
	GOOGLE_SHEET_ID,
	GOOGLE_SHEET_NAME,
	localProducts,
	loadProductsFromGoogleSheets,
	formatPrice,
	createWhatsappLink,
	getImagePreviewUrl,
	getImageFallbackUrl,
	normalizeCategory
};

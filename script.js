document.addEventListener('DOMContentLoaded', function () {
	const STORAGE_KEYS = { CART: 'shop_cart_v1', FAV: 'shop_fav_v1' }

	function loadCart() {
		try {
			return JSON.parse(localStorage.getItem(STORAGE_KEYS.CART) || '[]')
		} catch {
			return []
		}
	}

	function saveCart(cart) {
		localStorage.setItem(STORAGE_KEYS.CART, JSON.stringify(cart))
	}

	function loadFav() {
		try {
			return JSON.parse(localStorage.getItem(STORAGE_KEYS.FAV) || '[]')
		} catch {
			return []
		}
	}

	function saveFav(fav) {
		localStorage.setItem(STORAGE_KEYS.FAV, JSON.stringify(fav))
	}

	let cart = loadCart()
	let fav = loadFav()

	const cartCountEl = document.getElementById('cart-count')
	const favCountEl = document.getElementById('fav-count')

	function updateCounts() {
		if (cartCountEl) {
			cartCountEl.textContent = cart.reduce((s, i) => s + i.quantity, 0) || 0
		}
		if (favCountEl) {
			favCountEl.textContent = fav.length || 0
		}
	}

	updateCounts()

	const categoryGrid = document.getElementById('category-grid')

	function renderCategories() {
		if (!categoryGrid) return

		const categoryIcons = {
			Smartphones: '📱',
			Laptops: '💻',
			Headphones: '🎧',
			Tablets: '📟',
			'Smart Watches': '⌚',
			TVs: '📺',
			'Smart Home': '🏠',
			Accessories: '🔌',
			Cameras: '📷',
			Gaming: '🎮',
		}

		let html = ''
		backand.forEach(group => {
			html += `
                <div class="category-card" data-category="${group.category}">
                    <div class="category-icon" style="background: linear-gradient(135deg, #ff6700, #ff8c42);">
                        <span style="font-size: 32px;">${
													categoryIcons[group.category] || '📦'
												}</span>
                    </div>
                    <div class="category-name">${group.category}</div>
                    <p>${group.products.length} товаров</p>
                </div>`
		})

		categoryGrid.innerHTML = html

		document.querySelectorAll('.category-card').forEach(card => {
			card.addEventListener('click', () => {
				const cat = card.dataset.category
				renderProducts(cat)
				window.scrollTo({ top: 120, behavior: 'smooth' })
			})
		}) 
	}

	renderCategories()

	const productDetail = document.getElementById('product-detail')
	const categoryGridSection = document.querySelector('.categories')

	function renderProducts(categoryName) {
		if (!categoryName) {
			categoryGridSection.style.display = 'block'
			if (productDetail) productDetail.style.display = 'block'
			renderCategories()
			return
		}

		const group = backand.find(g => g.category === categoryName)
		if (!group) {
			categoryGrid.innerHTML = '<p>Товары не найдены.</p>'
			return
		}

		const productIcons = {
			Smartphones: '📱',
			Laptops: '💻',
			Headphones: '🎧',
			Tablets: '📟',
			'Smart Watches': '⌚',
			TVs: '📺',
			'Smart Home': '🏠',
			Accessories: '🔌',
			Cameras: '📷',
			Gaming: '🎮',
		}

		let html = ''
		group.products.forEach(p => {
			const isFav = fav.includes(p.id)
			html += `
                <div class="category-card product-card" data-id="${p.id}">
                    <div class="category-icon" style="background: linear-gradient(135deg, #ff6700, #ff8c42);">
                        <span style="font-size: 32px;">${
													productIcons[categoryName] || '📦'
												}</span>
                    </div>
                    <div class="category-name">${p.name}</div>
                    <p>${formatIDR(p.price_idr)}</p>
                    <button class="btn btn-outline quick-add" data-id="${p.id}">
                        <i class="fas fa-cart-plus"></i> В корзину
                    </button>
                    <button class="btn btn-outline quick-fav ${
											isFav ? 'active' : ''
										}" data-id="${p.id}">
                        <i class="${isFav ? 'fas' : 'far'} fa-heart"></i>
                    </button>
                </div>`
		})

		categoryGrid.innerHTML = html
		if (categoryGridSection) categoryGridSection.style.display = 'block'
		if (productDetail) productDetail.style.display = 'none'

		document.querySelectorAll('.product-card').forEach(card => {
			card.addEventListener('click', e => {
				if (e.target.closest('button')) return
				const id = card.dataset.id
				const prod = findProductById(id)
				if (prod) {
					populateDetail(prod)
					if (productDetail) productDetail.style.display = 'block'
					window.scrollTo({ top: 80, behavior: 'smooth' })
				}
			})
		})

		document.querySelectorAll('.quick-add').forEach(btn => {
			btn.addEventListener('click', e => {
				e.stopPropagation()
				const id = btn.dataset.id
				const prod = findProductById(id)
				if (prod) {
					addToCart(prod, 1)
					showNotification('Товар добавлен в корзину!')
				}
			})
		})

		document.querySelectorAll('.quick-fav').forEach(btn => {
			btn.addEventListener('click', e => {
				e.stopPropagation()
				const id = btn.dataset.id
				toggleFav(id)
				const icon = btn.querySelector('i')
				if (fav.includes(id)) {
					icon.classList.remove('far')
					icon.classList.add('fas')
					btn.classList.add('active')
					showNotification('Товар добавлен в избранное!')
				} else {
					icon.classList.remove('fas')
					icon.classList.add('far')
					btn.classList.remove('active')
				}
			})
		})
	}

	function findProductById(id) {
		for (const g of backand) {
			const found = g.products.find(p => p.id === id)
			if (found) return found
		}
		return null
	}

	function populateDetail(prod) {
		const elements = {
			mainImage: document.getElementById('main-product-image'),
			title: document.getElementById('product-title'),
			price: document.getElementById('product-price'),
			description: document.getElementById('product-description'),
			featureList: document.getElementById('feature-list'),
			category: document.getElementById('product-category'),
			addToCartBtn: document.getElementById('add-to-cart'),
			addToFavBtn: document.getElementById('add-to-fav'),
			thumbnailContainer: document.getElementById('thumbnail-container'),
		}

		if (elements.mainImage) {
			elements.mainImage.src = prod.image_url
			elements.mainImage.alt = prod.name
		}

		if (elements.category) {
			const category = backand.find(group =>
				group.products.some(p => p.id === prod.id)
			)
			if (category) {
				elements.category.textContent = category.category
			}
		}

		if (elements.title) elements.title.textContent = prod.name
		if (elements.price) elements.price.textContent = formatIDR(prod.price_idr)
		if (elements.description)
			elements.description.textContent = prod.short || prod.description || ''

		if (elements.featureList) {
			elements.featureList.innerHTML = ''
			if (prod.specs) {
				for (const [k, v] of Object.entries(prod.specs)) {
					const li = document.createElement('li')
					li.innerHTML = `<i class="fas fa-check"></i> ${k}: ${v}`
					elements.featureList.appendChild(li)
				}
			}
		}

		if (elements.thumbnailContainer) {
			elements.thumbnailContainer.innerHTML = ''

			const thumbnails = [prod.image_url]

			if (prod.additional_images) {
				thumbnails.push(...prod.additional_images)
			} else {
				thumbnails.push(prod.image_url, prod.image_url)
			}

			thumbnails.forEach((thumbSrc, index) => {
				const thumbnail = document.createElement('div')
				thumbnail.className = `thumbnail ${index === 0 ? 'active' : ''}`
				thumbnail.dataset.image = thumbSrc

				thumbnail.innerHTML = `
                    <img 
                        src="${thumbSrc}" 
                        alt="${prod.name} ${index + 1}"
                        onerror="this.src='img/placeholder.png'"
                    />
                `

				thumbnail.addEventListener('click', function () {
					document.querySelectorAll('.thumbnail').forEach(thumb => {
						thumb.classList.remove('active')
					})

					this.classList.add('active')

					if (elements.mainImage) {
						elements.mainImage.src = this.dataset.image
					}
				})

				elements.thumbnailContainer.appendChild(thumbnail)
			})
		}

		if (elements.addToCartBtn) elements.addToCartBtn.dataset.id = prod.id
		if (elements.addToFavBtn) elements.addToFavBtn.dataset.id = prod.id

		refreshDetailFavIcon()
	}

	function formatIDR(num) {
		if (typeof num !== 'number') return num
		return 'Rp ' + num.toString().replace(/\B(?=(\d{3})+(?!\d))/g, '.')
	}

	if (backand[0] && backand[0].products[0]) {
		populateDetail(backand[0].products[0])
	}

	const decreaseBtn = document.getElementById('decrease-qty')
	const increaseBtn = document.getElementById('increase-qty')
	const quantityInput = document.getElementById('product-qty')

	if (decreaseBtn && quantityInput) {
		decreaseBtn.addEventListener('click', () => {
			let v = parseInt(quantityInput.value) || 1
			if (v > 1) quantityInput.value = v - 1
		})
	}

	if (increaseBtn && quantityInput) {
		increaseBtn.addEventListener('click', () => {
			let v = parseInt(quantityInput.value) || 1
			quantityInput.value = v + 1
		})
	}

	const addToCartBtn = document.getElementById('add-to-cart')
	if (addToCartBtn) {
		addToCartBtn.addEventListener('click', function () {
			const id = this.dataset.id
			const prod = findProductById(id)
			const qty = parseInt(quantityInput ? quantityInput.value : 1) || 1
			if (prod) {
				addToCart(prod, qty)
				openCart()
				showNotification('Товар добавлен в корзину!')
			}
		})
	}

	const addToFavBtn = document.getElementById('add-to-fav')
	if (addToFavBtn) {
		addToFavBtn.addEventListener('click', function () {
			const id = this.dataset.id
			toggleFav(id)
			showNotification(
				fav.includes(id)
					? 'Товар добавлен в избранное!'
					: 'Товар удален из избранного'
			)
		})
	}

	function addToCart(product, qty = 1) {
		const existing = cart.find(c => c.id === product.id)
		if (existing) {
			existing.quantity += qty
		} else {
			cart.push({
				id: product.id,
				name: product.name,
				price: product.price_idr,
				image: product.image_url,
				quantity: qty,
			})
		}
		saveCart(cart)
		updateCounts()
		renderCartItems()
	}

	function removeFromCart(id) {
		cart = cart.filter(i => i.id !== id)
		saveCart(cart)
		updateCounts()
		renderCartItems()
		showNotification('Товар удален из корзины')
	}

	function updateCartQuantity(id, qty) {
		const item = cart.find(i => i.id === id)
		if (!item) return
		item.quantity = Math.max(1, qty)
		saveCart(cart)
		updateCounts()
		renderCartItems()
	}

	function toggleFav(id) {
		const idx = fav.indexOf(id)
		if (idx === -1) {
			fav.push(id)
		} else {
			fav.splice(idx, 1)
		}
		saveFav(fav)
		updateCounts()
		refreshDetailFavIcon()
		renderFavoritesItems()
	}

	function refreshDetailFavIcon() {
		const btn = document.getElementById('add-to-fav')
		if (!btn) return
		const id = btn.dataset.id
		const icon = btn.querySelector('i')
		if (!icon) return

		if (id && fav.includes(id)) {
			icon.classList.remove('far')
			icon.classList.add('fas')
		} else {
			icon.classList.remove('fas')
			icon.classList.add('far')
		}
	}

	const cartModal = document.getElementById('cart-modal')
	const cartAction = document.getElementById('cart-action')
	const closeCartBtn = document.getElementById('close-cart')
	const cartItemsContainer = document.getElementById('cart-items')
	const cartTotalEl = document.getElementById('cart-total')
	const clearCartBtn = document.getElementById('clear-cart')
	const checkoutBtn = document.getElementById('checkout')

	function openCart() {
		if (cartModal) {
			cartModal.style.display = 'flex'
			renderCartItems()
		}
	}

	function closeCart() {
		if (cartModal) cartModal.style.display = 'none'
	}

	if (cartAction) cartAction.addEventListener('click', openCart)
	if (closeCartBtn) closeCartBtn.addEventListener('click', closeCart)

	const favoritesModal = document.getElementById('favorites-modal')
	const favAction = document.getElementById('fav-action')
	const closeFavoritesBtn = document.getElementById('close-favorites')
	const favoritesItemsContainer = document.getElementById('favorites-items')
	const favoritesTotalEl = document.getElementById('favorites-total')
	const clearFavoritesBtn = document.getElementById('clear-favorites')

	function openFavorites() {
		if (favoritesModal) {
			favoritesModal.style.display = 'flex'
			renderFavoritesItems()
		}
	}

	function closeFavorites() {
		if (favoritesModal) favoritesModal.style.display = 'none'
	}

	if (favAction) favAction.addEventListener('click', openFavorites)
	if (closeFavoritesBtn)
		closeFavoritesBtn.addEventListener('click', closeFavorites)

	function renderFavoritesItems() {
		if (!favoritesItemsContainer || !favoritesTotalEl) return

		favoritesItemsContainer.innerHTML = ''

		if (!fav.length) {
			favoritesItemsContainer.innerHTML = `
                <div class="empty-favorites">
                    <i class="far fa-heart"></i>
                    <p>В избранном пока ничего нет</p>
                    <p>Добавляйте товары, нажимая на сердечко ❤️</p>
                </div>
            `
			favoritesTotalEl.textContent = '0'
			return
		}

		let html = ''
		fav.forEach(favId => {
			const product = findProductById(favId)
			if (product) {
				html += `
                    <div class="favorite-item" data-id="${product.id}">
                        <img src="${product.image_url}" alt="${
					product.name
				}" onerror="this.src='img/placeholder.png'">
                        <div class="info">
                            <h4 onclick="viewProductDetail('${product.id}')">${
					product.name
				}</h4>
                            <p>${formatIDR(product.price_idr)}</p>
                            <div class="product-description">${
															product.short || ''
														}</div>
                        </div>
                        <div class="actions">
                            <button class="btn btn-primary add-from-fav" data-id="${
															product.id
														}">
                                <i class="fas fa-cart-plus"></i> В корзину
                            </button>
                            <button class="btn btn-outline remove-from-fav" data-id="${
															product.id
														}">
                                <i class="fas fa-trash"></i> Удалить
                            </button>
                        </div>
                    </div>
                `
			}
		})

		favoritesItemsContainer.innerHTML = html
		favoritesTotalEl.textContent = fav.length

		document.querySelectorAll('.add-from-fav').forEach(btn => {
			btn.addEventListener('click', function () {
				const id = this.dataset.id
				const product = findProductById(id)
				if (product) {
					addToCart(product, 1)
					showNotification('Товар добавлен в корзину из избранного!')
				}
			})
		})

		document.querySelectorAll('.remove-from-fav').forEach(btn => {
			btn.addEventListener('click', function () {
				const id = this.dataset.id
				toggleFav(id)
				showNotification('Товар удален из избранного')
			})
		})

		document.querySelectorAll('.favorite-item .info h4').forEach(title => {
			title.addEventListener('click', function () {
				const id = this.closest('.favorite-item').dataset.id
				const product = findProductById(id)
				if (product) {
					populateDetail(product)
					closeFavorites()
					if (productDetail) productDetail.style.display = 'block'
					window.scrollTo({ top: 80, behavior: 'smooth' })
				}
			})
		})
	}

	window.viewProductDetail = function (productId) {
		const product = findProductById(productId)
		if (product) {
			populateDetail(product)
			closeFavorites()
			if (productDetail) productDetail.style.display = 'block'
			window.scrollTo({ top: 80, behavior: 'smooth' })
		}
	}

	function renderCartItems() {
		if (!cartItemsContainer || !cartTotalEl) return

		cartItemsContainer.innerHTML = ''
		if (!cart.length) {
			cartItemsContainer.innerHTML =
				'<p style="text-align: center; padding: 40px; color: #666;">Корзина пуста</p>'
			cartTotalEl.textContent = formatIDR(0)
			return
		}

		let total = 0
		cart.forEach(item => {
			total += item.price * item.quantity
			const itemEl = document.createElement('div')
			itemEl.className = 'cart-item'
			itemEl.innerHTML = `
                <img src="${item.image}" alt="${
				item.name
			}" onerror="this.src='img/placeholder.png'">
                <div class="info">
                    <h4>${item.name}</h4>
                    <p>${formatIDR(item.price)} x ${
				item.quantity
			} = <strong>${formatIDR(item.price * item.quantity)}</strong></p>
                    <div class="small-controls">
                        <button class="btn small dec-qty" data-id="${
													item.id
												}">-</button>
                        <input type="number" min="1" value="${
													item.quantity
												}" class="cart-qty" data-id="${item.id}">
                        <button class="btn small inc-qty" data-id="${
													item.id
												}">+</button>
                        <button class="btn small remove" data-id="${
													item.id
												}">Удалить</button>
                    </div>
                </div>`
			cartItemsContainer.appendChild(itemEl)
		})

		cartTotalEl.textContent = formatIDR(total)

		document.querySelectorAll('.cart-qty').forEach(input => {
			input.addEventListener('change', e => {
				const id = e.target.dataset.id
				const v = parseInt(e.target.value) || 1
				updateCartQuantity(id, v)
			})
		})

		document.querySelectorAll('.dec-qty').forEach(btn => {
			btn.addEventListener('click', () => {
				const id = btn.dataset.id
				const item = cart.find(i => i.id === id)
				if (item) updateCartQuantity(id, Math.max(1, item.quantity - 1))
			})
		})

		document.querySelectorAll('.inc-qty').forEach(btn => {
			btn.addEventListener('click', () => {
				const id = btn.dataset.id
				const item = cart.find(i => i.id === id)
				if (item) updateCartQuantity(id, item.quantity + 1)
			})
		})

		document.querySelectorAll('.remove').forEach(btn => {
			btn.addEventListener('click', () => {
				const id = btn.dataset.id
				removeFromCart(id)
			})
		})
	}

	if (clearCartBtn) {
		clearCartBtn.addEventListener('click', () => {
			if (!confirm('Очистить корзину?')) return
			cart = []
			saveCart(cart)
			updateCounts()
			renderCartItems()
			showNotification('Корзина очищена')
		})
	}

	if (clearFavoritesBtn) {
		clearFavoritesBtn.addEventListener('click', () => {
			if (!confirm('Очистить избранное?')) return
			fav = []
			saveFav(fav)
			updateCounts()
			renderFavoritesItems()
			showNotification('Избранное очищено')
		})
	}

	if (checkoutBtn) {
		checkoutBtn.addEventListener('click', () => {
			if (!cart.length) {
				showNotification('Корзина пуста', 'error')
				return
			}
			alert('Спасибо! Ваш заказ принят. (демо)')
			cart = []
			saveCart(cart)
			updateCounts()
			renderCartItems()
			closeCart()
			showNotification('Заказ успешно оформлен!')
		})
	}

	window.addEventListener('click', e => {
		if (e.target === cartModal) closeCart()
		if (e.target === favoritesModal) closeFavorites()
	})

	document.querySelectorAll('.nav-links a').forEach(a => {
		a.addEventListener('click', function (e) {
			e.preventDefault()
			const nav = this.dataset.nav || 'all'

			document.querySelectorAll('.nav-links a').forEach(link => {
				link.classList.remove('active')
			})
			this.classList.add('active')

			if (nav === 'all') {
				renderCategories()
				if (productDetail) productDetail.style.display = 'block'
				window.scrollTo({ top: 0, behavior: 'smooth' })
			} else {
				renderProducts(nav)
				window.scrollTo({ top: 0, behavior: 'smooth' })
			}
		})
	})

	function showNotification(message, type = 'success') {
		const notification = document.createElement('div')
		notification.className = `notification ${type}`
		notification.innerHTML = `
            <i class="fas fa-${
							type === 'success' ? 'check' : 'exclamation'
						}"></i>
            ${message}
        `

		notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: ${type === 'success' ? '#4CAF50' : '#f44336'};
            color: white;
            padding: 15px 20px;
            border-radius: 8px;
            box-shadow: 0 5px 15px rgba(0,0,0,0.3);
            z-index: 10001;
            animation: slideIn 0.3s ease;
            display: flex;
            align-items: center;
            gap: 10px;
        `

		document.body.appendChild(notification)

		setTimeout(() => {
			notification.style.animation = 'slideOut 0.3s ease'
			setTimeout(() => {
				if (notification.parentNode) {
					notification.parentNode.removeChild(notification)
				}
			}, 300)
		}, 3000)
	}

	const style = document.createElement('style')
	style.textContent = `
        @keyframes slideIn {
            from { transform: translateX(100%); opacity: 0; }
            to { transform: translateX(0); opacity: 1; }
        }
        @keyframes slideOut {
            from { transform: translateX(0); opacity: 1; }
            to { transform: translateX(100%); opacity: 0; }
        }
    `
	document.head.appendChild(style)

	updateCounts()
	renderCartItems()
	renderFavoritesItems()
	refreshDetailFavIcon()

	window.addEventListener('keydown', e => {
		if (e.key === 'Escape') {
			closeCart()
			closeFavorites()
		}
	})

	document.querySelectorAll('.footer-links a[data-nav]').forEach(link => {
		link.addEventListener('click', function (e) {
			e.preventDefault()
			const nav = this.dataset.nav
			renderProducts(nav)
			window.scrollTo({ top: 0, behavior: 'smooth' })
		})
	})
})

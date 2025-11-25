// Sistema de Menu Interativo
class MenuSystem {
    constructor() {
        this.cart = [];
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.setupCart();
        this.updateCartDisplay();
    }

    setupEventListeners() {
        // Filtros de categoria
        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                this.filterMenu(e.target.dataset.filter);
                this.setActiveFilter(e.target);
            });
        });

        // Botões de adicionar ao carrinho
        document.querySelectorAll('.add-to-cart-btn').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const item = e.target.dataset.item;
                const price = parseFloat(e.target.dataset.price);
                this.addToCart(item, price);
            });
        });

        // Carrinho
        document.querySelector('.cart-toggle').addEventListener('click', () => {
            this.toggleCart();
        });

        document.querySelector('.close-cart').addEventListener('click', () => {
            this.toggleCart();
        });

        // Fechar pedido
        document.querySelector('.checkout-btn').addEventListener('click', () => {
            this.checkout();
        });
    }

    filterMenu(category) {
        const sections = document.querySelectorAll('.menu-section');
        
        sections.forEach(section => {
            if (category === 'all' || section.dataset.category === category) {
                section.style.display = 'block';
                // Animação de entrada
                section.style.animation = 'fadeIn 0.5s ease-in';
            } else {
                section.style.display = 'none';
            }
        });
    }

    setActiveFilter(activeBtn) {
        document.querySelectorAll('.filter-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        activeBtn.classList.add('active');
    }

    setupCart() {
        // Carregar carrinho do localStorage
        const savedCart = localStorage.getItem('restaurantCart');
        if (savedCart) {
            this.cart = JSON.parse(savedCart);
        }
    }

    addToCart(item, price) {
        // Adicionar item ao carrinho
        const cartItem = {
            id: Date.now(),
            name: item,
            price: price,
            quantity: 1
        };

        this.cart.push(cartItem);
        this.saveCart();
        this.updateCartDisplay();
        this.showAddToCartAnimation(item);
    }

    removeFromCart(itemId) {
        this.cart = this.cart.filter(item => item.id !== itemId);
        this.saveCart();
        this.updateCartDisplay();
    }

    updateCartDisplay() {
        const cartCount = document.querySelector('.cart-count');
        const cartBadge = document.querySelector('.cart-badge');
        const cartItems = document.querySelector('.cart-items');
        const totalValue = document.querySelector('.total-value');

        // Atualizar contadores
        const totalItems = this.cart.reduce((sum, item) => sum + item.quantity, 0);
        cartCount.textContent = totalItems;
        cartBadge.textContent = totalItems;

        // Atualizar lista de itens
        cartItems.innerHTML = this.cart.map(item => `
            <div class="cart-item" data-id="${item.id}">
                <div class="cart-item-info">
                    <h4>${item.name}</h4>
                    <p>R$ ${item.price.toFixed(2)}</p>
                </div>
                <div class="cart-item-controls">
                    <button class="remove-item" data-id="${item.id}">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </div>
        `).join('');

        // Atualizar total
        const total = this.cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        totalValue.textContent = `R$ ${total.toFixed(2)}`;

        // Adicionar event listeners para remover itens
        document.querySelectorAll('.remove-item').forEach(btn => {
            btn.addEventListener('click', (e) => {
                const itemId = parseInt(e.target.closest('.remove-item').dataset.id);
                this.removeFromCart(itemId);
            });
        });
    }

    toggleCart() {
        document.querySelector('.cart-sidebar').classList.toggle('open');
    }

    showAddToCartAnimation(itemName) {
        // Criar notificação de item adicionado
        const notification = document.createElement('div');
        notification.className = 'cart-notification';
        notification.innerHTML = `
            <i class="fas fa-check"></i>
            ${itemName} adicionado ao carrinho!
        `;
        
        document.body.appendChild(notification);
        
        // Animação
        setTimeout(() => notification.classList.add('show'), 100);
        setTimeout(() => {
            notification.classList.remove('show');
            setTimeout(() => notification.remove(), 300);
        }, 3000);
    }

    checkout() {
        if (this.cart.length === 0) {
            alert('Seu carrinho está vazio!');
            return;
        }

        const total = this.cart.reduce((sum, item) => sum + (item.price * item.quantity), 0);
        
        if (confirm(`Confirmar pedido no valor de R$ ${total.toFixed(2)}?`)) {
            // Simular envio do pedido
            alert('Pedido realizado com sucesso!');
            this.cart = [];
            this.saveCart();
            this.updateCartDisplay();
            this.toggleCart();
        }
    }

    saveCart() {
        localStorage.setItem('restaurantCart', JSON.stringify(this.cart));
    }
}

// Inicializar o sistema quando a página carregar
document.addEventListener('DOMContentLoaded', () => {
    new MenuSystem();
});

// CSS para animações
const style = document.createElement('style');
style.textContent = `
    @keyframes fadeIn {
        from { opacity: 0; transform: translateY(20px); }
        to { opacity: 1; transform: translateY(0); }
    }
    
    .cart-notification {
        position: fixed;
        top: 20px;
        right: 20px;
        background: var(--success-color);
        color: white;
        padding: 1rem 1.5rem;
        border-radius: 8px;
        box-shadow: 0 4px 12px rgba(0,0,0,0.15);
        transform: translateX(400px);
        transition: transform 0.3s ease;
        z-index: 1001;
        display: flex;
        align-items: center;
        gap: 0.5rem;
    }
    
    .cart-notification.show {
        transform: translateX(0);
    }
    
    .cart-item {
        display: flex;
        justify-content: space-between;
        align-items: center;
        padding: 1rem;
        border-bottom: 1px solid var(--border-color);
    }
    
    .cart-item-info h4 {
        margin-bottom: 0.25rem;
        color: var(--text-primary);
    }
    
    .cart-item-info p {
        color: var(--text-secondary);
        font-weight: 600;
    }
    
    .remove-item {
        background: var(--accent-color);
        color: white;
        border: none;
        padding: 0.5rem;
        border-radius: 4px;
        cursor: pointer;
        transition: var(--transition);
    }
    
    .remove-item:hover {
        background: #c0392b;
    }
`;
document.head.appendChild(style);
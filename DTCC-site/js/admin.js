class RestauranteManager {
    constructor() {
        this.initializeData();
        this.initializeEventListeners();
        this.initializePage();
    }

    // Inicializar dados do localStorage
    initializeData() {
        // Dados das reservas
        if (!localStorage.getItem('reservas')) {
            localStorage.setItem('reservas', JSON.stringify([
                {
                    id: 1,
                    cliente: 'João Silva',
                    telefone: '(11) 99999-9999',
                    data: '2024-08-30',
                    hora: '19:00',
                    pessoas: 4,
                    mesa: 5,
                    status: 'confirmada',
                    observacoes: 'Aniversário'
                },
                {
                    id: 2,
                    cliente: 'Maria Santos',
                    telefone: '(11) 88888-8888',
                    data: '2024-08-30',
                    hora: '20:30',
                    pessoas: 2,
                    mesa: 12,
                    status: 'pendente',
                    observacoes: ''
                }
            ]));
        }

        // Dados do estoque
        if (!localStorage.getItem('estoque')) {
            localStorage.setItem('estoque', JSON.stringify([
                {
                    id: 1,
                    nome: 'Filé Mignon',
                    categoria: 'carnes',
                    quantidade: 2.5,
                    unidade: 'kg',
                    minimo: 5,
                    ultimaAtualizacao: new Date().toISOString()
                },
                {
                    id: 2,
                    nome: 'Massa Penne',
                    categoria: 'massas',
                    quantidade: 8,
                    unidade: 'pct',
                    minimo: 10,
                    ultimaAtualizacao: new Date().toISOString()
                },
                {
                    id: 3,
                    nome: 'Tomate',
                    categoria: 'verduras',
                    quantidade: 15,
                    unidade: 'kg',
                    minimo: 20,
                    ultimaAtualizacao: new Date().toISOString()
                },
                {
                    id: 4,
                    nome: 'Azeite',
                    categoria: 'temperos',
                    quantidade: 0.5,
                    unidade: 'l',
                    minimo: 2,
                    ultimaAtualizacao: new Date().toISOString()
                }
            ]));
        }

        // Capacidade do restaurante
        if (!localStorage.getItem('capacidade')) {
            localStorage.setItem('capacidade', JSON.stringify({
                atual: 45,
                maximo: 120,
                mesas: this.generateTables()
            }));
        }

        // Histórico de atividades
        if (!localStorage.getItem('atividades')) {
            localStorage.setItem('atividades', JSON.stringify([
                {
                    tipo: 'reserva',
                    texto: 'Nova reserva criada - João Silva',
                    tempo: '5 min atrás'
                },
                {
                    tipo: 'estoque',
                    texto: 'Estoque crítico - Azeite',
                    tempo: '10 min atrás'
                },
                {
                    tipo: 'capacidade',
                    texto: '5 clientes entraram',
                    tempo: '15 min atrás'
                }
            ]));
        }
    }

    // Gerar layout das mesas
    generateTables() {
        const tables = [];
        for (let i = 1; i <= 30; i++) {
            const statuses = ['available', 'occupied', 'reserved'];
            tables.push({
                numero: i,
                capacidade: i <= 10 ? 2 : i <= 20 ? 4 : 6,
                status: statuses[Math.floor(Math.random() * statuses.length)]
            });
        }
        return tables;
    }

    // Event Listeners
    initializeEventListeners() {
        // Formulário de reserva
        document.getElementById('reservaForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.salvarReserva();
        });

        // Formulário de item de estoque
        document.getElementById('itemForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.salvarItem();
        });

        // Fechar modais clicando fora
        document.addEventListener('click', (e) => {
            if (e.target.classList.contains('modal')) {
                e.target.classList.remove('active');
            }
        });
    }

    // Inicializar página
    initializePage() {
        this.updateDateTime();
        this.updateRestaurantStatus();
        this.loadDashboard();
        this.loadReservas();
        this.loadEstoque();
        this.loadCapacidade();
        this.loadRotacao();
        this.populateMesaSelect();
        
        // Atualizar a cada minuto
        setInterval(() => {
            this.updateDateTime();
            this.updateRestaurantStatus();
        }, 60000);
    }

    // Atualizar data/hora
    updateDateTime() {
        const now = new Date();
        const timeString = now.toLocaleString('pt-BR', {
            weekday: 'long',
            year: 'numeric',
            month: 'long',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
        document.getElementById('currentTime').textContent = timeString;
    }

    // Atualizar status do restaurante
    updateRestaurantStatus() {
        const capacidade = JSON.parse(localStorage.getItem('capacidade'));
        const ocupacao = (capacidade.atual / capacidade.maximo) * 100;
        const statusIndicator = document.getElementById('statusIndicator');
        const statusText = document.getElementById('statusText');

        if (ocupacao < 30) {
            statusIndicator.className = 'status-indicator empty';
            statusText.textContent = 'Vazio';
        } else if (ocupacao < 70) {
            statusIndicator.className = 'status-indicator half';
            statusText.textContent = 'Meio Cheio';
        } else {
            statusIndicator.className = 'status-indicator full';
            statusText.textContent = 'Cheio';
        }
    }

    // Carregar Dashboard
    loadDashboard() {
        const reservas = JSON.parse(localStorage.getItem('reservas'));
        const estoque = JSON.parse(localStorage.getItem('estoque'));
        const capacidade = JSON.parse(localStorage.getItem('capacidade'));
        const atividades = JSON.parse(localStorage.getItem('atividades'));

        // Estatísticas
        const hoje = new Date().toISOString().split('T')[0];
        const reservasHoje = reservas.filter(r => r.data === hoje).length;
        const ocupacao = Math.round((capacidade.atual / capacidade.maximo) * 100);
        const estoqueAlerta = estoque.filter(item => item.quantidade <= item.minimo).length;
        const faturamento = this.calculateDailyRevenue();

        document.getElementById('reservasHoje').textContent = reservasHoje;
        document.getElementById('ocupacaoAtual').textContent = ocupacao + '%';
        document.getElementById('estoqueAlerta').textContent = estoqueAlerta;
        document.getElementById('faturamentoHoje').textContent = faturamento;

        // Pratos populares
        this.loadPopularDishes();

        // Atividades recentes
        this.loadRecentActivities();
    }

    // Calcular faturamento diário
    calculateDailyRevenue() {
        const pratos = {
            'Salada Fresca': 32.90,
            'Penne ao Molho Pesto': 45.90,
            'Filé Mignon': 89.90,
            'Panquecas com Frutas': 28.90,
            'Pizza Margherita': 52.90,
            'Cheesecake de Frutas Vermelhas': 24.90
        };

        // Simulação baseada na ocupação
        const capacidade = JSON.parse(localStorage.getItem('capacidade'));
        const faturamento = (capacidade.atual * 45) + (Math.random() * 1000);
        return 'R$ ' + faturamento.toFixed(2);
    }

    // Carregar pratos populares
    loadPopularDishes() {
        const pratos = [
            { nome: 'Filé Mignon', pedidos: 15 },
            { nome: 'Pizza Margherita', pedidos: 12 },
            { nome: 'Penne ao Molho Pesto', pedidos: 10 },
            { nome: 'Salada Fresca', pedidos: 8 },
            { nome: 'Panquecas com Frutas', pedidos: 6 }
        ];

        const container = document.getElementById('popularDishes');
        container.innerHTML = pratos.map(prato => `
            <div class=\"dish-item\">
                <span class=\"dish-name\">${prato.nome}</span>
                <span class=\"dish-count\">${prato.pedidos}</span>
            </div>
        `).join('');
    }

    // Carregar atividades recentes
    loadRecentActivities() {
        const atividades = JSON.parse(localStorage.getItem('atividades'));
        const container = document.getElementById('activityList');

        container.innerHTML = atividades.map(atividade => `
            <div class=\"activity-item\">
                <div class=\"activity-icon ${atividade.tipo}\">
                    <i class=\"fas fa-${this.getActivityIcon(atividade.tipo)}\"></i>
                </div>
                <div class=\"activity-text\">
                    <div>${atividade.texto}</div>
                    <div class=\"activity-time\">${atividade.tempo}</div>
                </div>
            </div>
        `).join('');
    }

    getActivityIcon(tipo) {
        const icons = {
            reserva: 'calendar-alt',
            estoque: 'boxes',
            capacidade: 'users'
        };
        return icons[tipo] || 'info-circle';
    }

    // Carregar Reservas
    loadReservas() {
        const reservas = JSON.parse(localStorage.getItem('reservas'));
        const tbody = document.getElementById('reservasTableBody');

        tbody.innerHTML = reservas.map(reserva => `
            <tr>
                <td>${this.formatDateTime(reserva.data, reserva.hora)}</td>
                <td>${reserva.cliente}</td>
                <td>${reserva.telefone}</td>
                <td>${reserva.pessoas}</td>
                <td>Mesa ${reserva.mesa}</td>
                <td><span class=\"status-badge ${reserva.status}\">${reserva.status}</span></td>
                <td>
                    <button class=\"action-btn edit\" onclick=\"restaurante.editarReserva(${reserva.id})\">
                        <i class=\"fas fa-edit\"></i>
                    </button>
                    <button class=\"action-btn delete\" onclick=\"restaurante.deletarReserva(${reserva.id})\">
                        <i class=\"fas fa-trash\"></i>
                    </button>
                </td>
            </tr>
        `).join('');
    }

    formatDateTime(data, hora) {
        const date = new Date(data + 'T' + hora);
        return date.toLocaleString('pt-BR', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        });
    }

    // Carregar Estoque
    loadEstoque() {
        const estoque = JSON.parse(localStorage.getItem('estoque'));
        const tbody = document.getElementById('estoqueTableBody');

        // Contar por status
        let critico = 0, baixo = 0, ok = 0;
        estoque.forEach(item => {
            if (item.quantidade <= item.minimo * 0.3) critico++;
            else if (item.quantidade <= item.minimo) baixo++;
            else ok++;
        });

        document.getElementById('criticalCount').textContent = critico;
        document.getElementById('lowCount').textContent = baixo;
        document.getElementById('okCount').textContent = ok;

        // Preencher tabela
        tbody.innerHTML = estoque.map(item => {
            const status = this.getEstoqueStatus(item);
            return `
                <tr>
                    <td>${item.nome}</td>
                    <td>${item.categoria}</td>
                    <td>${item.quantidade} ${item.unidade}</td>
                    <td>${item.unidade}</td>
                    <td>${item.minimo} ${item.unidade}</td>
                    <td><span class=\"status-badge ${status}\">${status}</span></td>
                    <td>${new Date(item.ultimaAtualizacao).toLocaleString('pt-BR')}</td>
                    <td>
                        <button class=\"action-btn edit\" onclick=\"restaurante.editarItem(${item.id})\">
                            <i class=\"fas fa-edit\"></i>
                        </button>
                        <button class=\"action-btn delete\" onclick=\"restaurante.deletarItem(${item.id})\">
                            <i class=\"fas fa-trash\"></i>
                        </button>
                    </td>
                </tr>
            `;
        }).join('');
    }

    getEstoqueStatus(item) {
        if (item.quantidade <= item.minimo * 0.3) return 'critico';
        if (item.quantidade <= item.minimo) return 'baixo';
        return 'ok';
    }

    // Carregar Capacidade
    loadCapacidade() {
        const capacidade = JSON.parse(localStorage.getItem('capacidade'));
        const ocupacao = (capacidade.atual / capacidade.maximo) * 100;

        document.getElementById('currentCapacity').textContent = capacidade.atual;
        document.getElementById('maxCapacity').textContent = capacidade.maximo;
        document.getElementById('capacityMeter').style.width = ocupacao + '%';

        // Status text
        let statusText = '';
        if (ocupacao < 30) statusText = 'Restaurante Vazio';
        else if (ocupacao < 70) statusText = 'Restaurante Meio Cheio';
        else statusText = 'Restaurante Cheio';
        
        document.getElementById('capacityStatusText').textContent = statusText;

        // Layout das mesas
        this.loadTables();
    }

    loadTables() {
        const capacidade = JSON.parse(localStorage.getItem('capacidade'));
        const container = document.getElementById('tablesContainer');

        container.innerHTML = capacidade.mesas.map(mesa => `
            <div class=\"table-item ${mesa.status}\" onclick=\"restaurante.toggleMesa(${mesa.numero})\">
                ${mesa.numero}
            </div>
        `).join('');
    }

    // Carregar Rotação
    loadRotacao() {
        const capacidade = JSON.parse(localStorage.getItem('capacidade'));
        const ocupacao = (capacidade.atual / capacidade.maximo) * 100;

        // Recomendação
        let recomendacao = '';
        if (ocupacao < 30) {
            recomendacao = 'Período de baixa ocupação. Foque em pratos rápidos e promoções para atrair clientes.';
        } else if (ocupacao < 70) {
            recomendacao = 'Ocupação moderada. Mantenha produção equilibrada de todos os pratos do menu.';
        } else {
            recomendacao = 'Alta ocupação! Priorize pratos de preparo rápido e aumente a produção dos mais populares.';
        }

        document.getElementById('recommendationText').textContent = recomendacao;

        // Prioridades
        this.loadPriorities(ocupacao);

        // Insights
        this.loadInsights(ocupacao);
    }

    loadPriorities(ocupacao) {
        let priorities = [];

        if (ocupacao >= 70) {
            priorities = [
                {
                    nivel: 'high',
                    titulo: 'Alta Prioridade - Pratos Rápidos',
                    descricao: 'Saladas, massas simples, sanduíches'
                },
                {
                    nivel: 'medium',
                    titulo: 'Média Prioridade - Pratos Populares',
                    descricao: 'Pizza, filé mignon, penne'
                },
                {
                    nivel: 'low',
                    titulo: 'Baixa Prioridade - Pratos Elaborados',
                    descricao: 'Pratos com preparo longo'
                }
            ];
        } else {
            priorities = [
                {
                    nivel: 'medium',
                    titulo: 'Foque na Qualidade',
                    descricao: 'Aproveite para preparar pratos mais elaborados'
                },
                {
                    nivel: 'medium',
                    titulo: 'Prepare Bases',
                    descricao: 'Use o tempo para preparar molhos e acompanhamentos'
                }
            ];
        }

        const container = document.getElementById('prioritiesGrid');
        container.innerHTML = priorities.map(priority => `
            <div class=\"priority-item ${priority.nivel}\">
                <div class=\"priority-title\">${priority.titulo}</div>
                <div class=\"priority-description\">${priority.descricao}</div>
            </div>
        `).join('');
    }

    loadInsights(ocupacao) {
        const insights = [
            {
                titulo: 'Otimização de Estoque',
                descricao: 'Monitore ingredientes com baixo estoque para evitar falta de pratos'
            },
            {
                titulo: 'Tempo de Preparo',
                descricao: `Com ${Math.round(ocupacao)}% de ocupação, priorize pratos com tempo de preparo adequado`
            },
            {
                titulo: 'Rotação de Mesas',
                descricao: 'Acelere o atendimento em horários de pico para aumentar a rotatividade'
            }
        ];

        const container = document.getElementById('insightsList');
        container.innerHTML = insights.map(insight => `
            <div class=\"insight-item\">
                <div class=\"insight-icon\">
                    <i class=\"fas fa-lightbulb\"></i>
                </div>
                <div class=\"insight-text\">
                    <div class=\"insight-title\">${insight.titulo}</div>
                    <div class=\"insight-description\">${insight.descricao}</div>
                </div>
            </div>
        `).join('');
    }

    // Funcionalidades de Capacidade
    adicionarCliente() {
        const capacidade = JSON.parse(localStorage.getItem('capacidade'));
        if (capacidade.atual < capacidade.maximo) {
            capacidade.atual += 1;
            localStorage.setItem('capacidade', JSON.stringify(capacidade));
            this.loadCapacidade();
            this.updateRestaurantStatus();
            this.loadDashboard();
            this.addActivity('capacidade', 'Cliente entrou no restaurante', 'agora');
        }
    }

    removerCliente() {
        const capacidade = JSON.parse(localStorage.getItem('capacidade'));
        if (capacidade.atual > 0) {
            capacidade.atual -= 1;
            localStorage.setItem('capacidade', JSON.stringify(capacidade));
            this.loadCapacidade();
            this.updateRestaurantStatus();
            this.loadDashboard();
            this.addActivity('capacidade', 'Cliente saiu do restaurante', 'agora');
        }
    }

    toggleMesa(numero) {
        const capacidade = JSON.parse(localStorage.getItem('capacidade'));
        const mesa = capacidade.mesas.find(m => m.numero === numero);
        
        if (mesa) {
            const statuses = ['available', 'occupied', 'reserved'];
            const currentIndex = statuses.indexOf(mesa.status);
            mesa.status = statuses[(currentIndex + 1) % statuses.length];
            
            localStorage.setItem('capacidade', JSON.stringify(capacidade));
            this.loadTables();
        }
    }

    // Modais
    openReservaModal(id = null) {
        const modal = document.getElementById('reservaModal');
        const form = document.getElementById('reservaForm');
        
        if (id) {
            const reservas = JSON.parse(localStorage.getItem('reservas'));
            const reserva = reservas.find(r => r.id === id);
            if (reserva) {
                document.getElementById('reservaModalTitle').textContent = 'Editar Reserva';
                document.getElementById('reservaCliente').value = reserva.cliente;
                document.getElementById('reservaTelefone').value = reserva.telefone;
                document.getElementById('reservaData').value = reserva.data;
                document.getElementById('reservaHora').value = reserva.hora;
                document.getElementById('reservaPessoas').value = reserva.pessoas;
                document.getElementById('reservaMesa').value = reserva.mesa;
                document.getElementById('reservaObservacoes').value = reserva.observacoes;
                form.dataset.editId = id;
            }
        } else {
            document.getElementById('reservaModalTitle').textContent = 'Nova Reserva';
            form.reset();
            delete form.dataset.editId;
        }
        
        modal.classList.add('active');
    }

    closeReservaModal() {
        document.getElementById('reservaModal').classList.remove('active');
    }

    openItemModal(id = null) {
        const modal = document.getElementById('itemModal');
        const form = document.getElementById('itemForm');
        
        if (id) {
            const estoque = JSON.parse(localStorage.getItem('estoque'));
            const item = estoque.find(i => i.id === id);
            if (item) {
                document.getElementById('itemModalTitle').textContent = 'Editar Item';
                document.getElementById('itemNome').value = item.nome;
                document.getElementById('itemCategoria').value = item.categoria;
                document.getElementById('itemQuantidade').value = item.quantidade;
                document.getElementById('itemUnidade').value = item.unidade;
                document.getElementById('itemMinimo').value = item.minimo;
                form.dataset.editId = id;
            }
        } else {
            document.getElementById('itemModalTitle').textContent = 'Novo Item';
            form.reset();
            delete form.dataset.editId;
        }
        
        modal.classList.add('active');
    }

    closeItemModal() {
        document.getElementById('itemModal').classList.remove('active');
    }

    // Salvar dados
    salvarReserva() {
        const form = document.getElementById('reservaForm');
        const formData = new FormData(form);
        
        const reserva = {
            cliente: document.getElementById('reservaCliente').value,
            telefone: document.getElementById('reservaTelefone').value,
            data: document.getElementById('reservaData').value,
            hora: document.getElementById('reservaHora').value,
            pessoas: parseInt(document.getElementById('reservaPessoas').value),
            mesa: parseInt(document.getElementById('reservaMesa').value),
            observacoes: document.getElementById('reservaObservacoes').value,
            status: 'confirmada'
        };

        let reservas = JSON.parse(localStorage.getItem('reservas'));

        if (form.dataset.editId) {
            // Editar reserva existente
            const id = parseInt(form.dataset.editId);
            const index = reservas.findIndex(r => r.id === id);
            if (index !== -1) {
                reservas[index] = { ...reservas[index], ...reserva };
                this.addActivity('reserva', `Reserva editada - ${reserva.cliente}`, 'agora');
            }
        } else {
            // Nova reserva
            reserva.id = Date.now();
            reservas.push(reserva);
            this.addActivity('reserva', `Nova reserva criada - ${reserva.cliente}`, 'agora');
        }

        localStorage.setItem('reservas', JSON.stringify(reservas));
        this.loadReservas();
        this.loadDashboard();
        this.closeReservaModal();
    }

    salvarItem() {
        const form = document.getElementById('itemForm');
        
        const item = {
            nome: document.getElementById('itemNome').value,
            categoria: document.getElementById('itemCategoria').value,
            quantidade: parseFloat(document.getElementById('itemQuantidade').value),
            unidade: document.getElementById('itemUnidade').value,
            minimo: parseFloat(document.getElementById('itemMinimo').value),
            ultimaAtualizacao: new Date().toISOString()
        };

        let estoque = JSON.parse(localStorage.getItem('estoque'));

        if (form.dataset.editId) {
            // Editar item existente
            const id = parseInt(form.dataset.editId);
            const index = estoque.findIndex(i => i.id === id);
            if (index !== -1) {
                estoque[index] = { ...estoque[index], ...item };
                this.addActivity('estoque', `Item editado - ${item.nome}`, 'agora');
            }
        } else {
            // Novo item
            item.id = Date.now();
            estoque.push(item);
            this.addActivity('estoque', `Novo item adicionado - ${item.nome}`, 'agora');
        }

        localStorage.setItem('estoque', JSON.stringify(estoque));
        this.loadEstoque();
        this.loadDashboard();
        this.closeItemModal();
    }

    // Deletar dados
    deletarReserva(id) {
        if (confirm('Tem certeza que deseja deletar esta reserva?')) {
            let reservas = JSON.parse(localStorage.getItem('reservas'));
            const reserva = reservas.find(r => r.id === id);
            reservas = reservas.filter(r => r.id !== id);
            localStorage.setItem('reservas', JSON.stringify(reservas));
            
            this.loadReservas();
            this.loadDashboard();
            this.addActivity('reserva', `Reserva cancelada - ${reserva.cliente}`, 'agora');
        }
    }

    deletarItem(id) {
        if (confirm('Tem certeza que deseja deletar este item?')) {
            let estoque = JSON.parse(localStorage.getItem('estoque'));
            const item = estoque.find(i => i.id === id);
            estoque = estoque.filter(i => i.id !== id);
            localStorage.setItem('estoque', JSON.stringify(estoque));
            
            this.loadEstoque();
            this.loadDashboard();
            this.addActivity('estoque', `Item removido - ${item.nome}`, 'agora');
        }
    }

    // Editar dados
    editarReserva(id) {
        this.openReservaModal(id);
    }

    editarItem(id) {
        this.openItemModal(id);
    }

    // Filtros
    filtrarReservas() {
        const filtroData = document.getElementById('filtroData').value;
        const filtroStatus = document.getElementById('filtroStatus').value;
        const filtroCliente = document.getElementById('filtroCliente').value.toLowerCase();

        const reservas = JSON.parse(localStorage.getItem('reservas'));
        const reservasFiltradas = reservas.filter(reserva => {
            const matchData = !filtroData || reserva.data === filtroData;
            const matchStatus = !filtroStatus || reserva.status === filtroStatus;
            const matchCliente = !filtroCliente || reserva.cliente.toLowerCase().includes(filtroCliente);
            return matchData && matchStatus && matchCliente;
        });

        this.renderReservasTable(reservasFiltradas);
    }

    filtrarEstoque() {
        const filtroCategoria = document.getElementById('filtroCategoria').value;
        const filtroEstatus = document.getElementById('filtroEstatus').value;
        const filtroItem = document.getElementById('filtroItem').value.toLowerCase();

        const estoque = JSON.parse(localStorage.getItem('estoque'));
        const estoqueFiltrado = estoque.filter(item => {
            const matchCategoria = !filtroCategoria || item.categoria === filtroCategoria;
            const status = this.getEstoqueStatus(item);
            const matchEstatus = !filtroEstatus || status === filtroEstatus;
            const matchItem = !filtroItem || item.nome.toLowerCase().includes(filtroItem);
            return matchCategoria && matchEstatus && matchItem;
        });

        this.renderEstoqueTable(estoqueFiltrado);
    }

    renderReservasTable(reservas) {
        const tbody = document.getElementById('reservasTableBody');
        tbody.innerHTML = reservas.map(reserva => `
            <tr>
                <td>${this.formatDateTime(reserva.data, reserva.hora)}</td>
                <td>${reserva.cliente}</td>
                <td>${reserva.telefone}</td>
                <td>${reserva.pessoas}</td>
                <td>Mesa ${reserva.mesa}</td>
                <td><span class=\"status-badge ${reserva.status}\">${reserva.status}</span></td>
                <td>
                    <button class=\"action-btn edit\" onclick=\"restaurante.editarReserva(${reserva.id})\">
                        <i class=\"fas fa-edit\"></i>
                    </button>
                    <button class=\"action-btn delete\" onclick=\"restaurante.deletarReserva(${reserva.id})\">
                        <i class=\"fas fa-trash\"></i>
                    </button>
                </td>
            </tr>
        `).join('');
    }

    renderEstoqueTable(estoque) {
        const tbody = document.getElementById('estoqueTableBody');
        tbody.innerHTML = estoque.map(item => {
            const status = this.getEstoqueStatus(item);
            return `
                <tr>
                    <td>${item.nome}</td>
                    <td>${item.categoria}</td>
                    <td>${item.quantidade} ${item.unidade}</td>
                    <td>${item.unidade}</td>
                    <td>${item.minimo} ${item.unidade}</td>
                    <td><span class=\"status-badge ${status}\">${status}</span></td>
                    <td>${new Date(item.ultimaAtualizacao).toLocaleString('pt-BR')}</td>
                    <td>
                        <button class=\"action-btn edit\" onclick=\"restaurante.editarItem(${item.id})\">
                            <i class=\"fas fa-edit\"></i>
                        </button>
                        <button class=\"action-btn delete\" onclick=\"restaurante.deletarItem(${item.id})\">
                            <i class=\"fas fa-trash\"></i>
                        </button>
                    </td>
                </tr>
            `;
        }).join('');
    }

    // Utilitários
    populateMesaSelect() {
        const select = document.getElementById('reservaMesa');
        const capacidade = JSON.parse(localStorage.getItem('capacidade'));
        
        select.innerHTML = '<option value=\"\">Selecione uma mesa</option>' +
            capacidade.mesas.map(mesa => 
                `<option value=\"${mesa.numero}\">Mesa ${mesa.numero} (${mesa.capacidade} pessoas)</option>`
            ).join('');
    }

    addActivity(tipo, texto, tempo) {
        let atividades = JSON.parse(localStorage.getItem('atividades'));
        atividades.unshift({ tipo, texto, tempo });
        atividades = atividades.slice(0, 10); // Manter apenas as 10 mais recentes
        localStorage.setItem('atividades', JSON.stringify(atividades));
        this.loadRecentActivities();
    }

    atualizarSugestoes() {
        this.loadRotacao();
        alert('Sugestões atualizadas com base na capacidade atual!');
    }
}

// Funções globais para navegação
function showSection(sectionName) {
    // Esconder todas as seções
    document.querySelectorAll('.admin-section').forEach(section => {
        section.classList.remove('active');
    });

    // Mostrar seção selecionada
    document.getElementById(sectionName).classList.add('active');

    // Atualizar navegação
    document.querySelectorAll('.nav-link').forEach(link => {
        link.classList.remove('active');
    });
    document.querySelector(`[onclick=\"showSection('${sectionName}')\"]`).classList.add('active');

    // Atualizar título
    const titles = {
        dashboard: 'Dashboard',
        reservas: 'Gestão de Reservas',
        estoque: 'Controle de Estoque',
        capacidade: 'Monitor de Capacidade',
        rotacao: 'Sistema de Rotação'
    };
    document.getElementById('section-title').textContent = titles[sectionName];
}

function toggleSidebar() {
    const sidebar = document.getElementById('sidebar');
    const mainContent = document.querySelector('.main-content');
    
    sidebar.classList.toggle('collapsed');
    mainContent.classList.toggle('expanded');
}

// Modal functions
function openReservaModal(id = null) {
    restaurante.openReservaModal(id);
}

function closeReservaModal() {
    restaurante.closeReservaModal();
}

function openItemModal(id = null) {
    restaurante.openItemModal(id);
}

function closeItemModal() {
    restaurante.closeItemModal();
}

// Capacity functions
function adicionarCliente() {
    restaurante.adicionarCliente();
}

function removerCliente() {
    restaurante.removerCliente();
}

function atualizarSugestoes() {
    restaurante.atualizarSugestoes();
}

// Filter functions
function filtrarReservas() {
    restaurante.filtrarReservas();
}

function filtrarEstoque() {
    restaurante.filtrarEstoque();
}

// Inicializar aplicação
let restaurante;
document.addEventListener('DOMContentLoaded', function() {
    restaurante = new RestauranteManager();
});
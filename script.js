document.addEventListener('DOMContentLoaded', function() {
    // Elementos da interface
    const elements = {
        screens: {
            n1: document.getElementById('n1Screen'),
            n2: document.getElementById('n2Screen')
        },
        buttons: {
            n1: document.getElementById('btnN1'),
            n2: document.getElementById('btnN2'),
            confirmarRecusa: document.getElementById('confirmarRecusa'),
            refreshQueue: document.getElementById('refreshQueueBtn'),
            openChatBtn: document.getElementById('openChatBtn'),
            sendMessageBtn: document.getElementById('sendMessageBtn'),
            exportExcelBtn: document.getElementById('exportExcelBtn'),
            exportExcelBtnN2: document.getElementById('exportExcelBtnN2')
        },
        forms: {
            atendimento: document.getElementById('atendimentoForm')
        },
        containers: {
            filaAtendimentos: document.getElementById('filaAtendimentos'),
            emptyQueueMessage: document.getElementById('emptyQueueMessage'),
            dashboardTable: document.getElementById('dashboardTable'),
            n2DashboardTable: document.getElementById('n2DashboardTable'),
            pendingCount: document.getElementById('pendingCount'),
            chatMessages: document.getElementById('chatMessages'),
            currentChatAtendimentoId: document.getElementById('currentChatAtendimentoId'),
            chatStatusBadge: document.getElementById('chatStatusBadge'),
            unreadMessagesBadge: document.getElementById('unreadMessagesBadge')
        },
        modals: {
            recusa: new bootstrap.Modal('#recusaModal'),
            detalhes: new bootstrap.Modal('#detalhesModal'),
            chat: new bootstrap.Modal('#chatModal')
        },
        inputs: {
            motivoRecusa: document.getElementById('motivoRecusa'),
            searchInput: document.getElementById('searchInput'),
            statusFilter: document.getElementById('statusFilter'),
            chatMessageInput: document.getElementById('chatMessageInput'),
            chatImageInput: document.getElementById('chatImageInput')
        }
    };

    // Estado da aplicação
    const state = {
        atendimentos: [],
        currentAtendimentoId: null,
        timeoutIntervals: {},
        chat: {
            messages: {},
            unreadCount: 0,
            currentChatId: null,
            isChatOpen: false
        }
    };

    /**
     * Inicializa a aplicação
     */
    function init() {
        // Mostra a tela N1 por padrão
        showScreen('n1');
        setupEventListeners();
        
        // Carrega dados de exemplo (para demonstração)
        loadSampleData();
    }

    /**
     * Configura todos os event listeners
     */
    function setupEventListeners() {
        // Navegação entre telas
        if (elements.buttons.n1) {
            elements.buttons.n1.addEventListener('click', () => showScreen('n1'));
        }
        
        if (elements.buttons.n2) {
            elements.buttons.n2.addEventListener('click', () => showScreen('n2'));
        }

        // Formulário
        if (elements.forms.atendimento) {
            elements.forms.atendimento.addEventListener('submit', handleFormSubmit);
        }

        // Ações
        if (elements.buttons.confirmarRecusa) {
            elements.buttons.confirmarRecusa.addEventListener('click', confirmarRecusa);
        }

        if (elements.buttons.refreshQueue) {
            elements.buttons.refreshQueue.addEventListener('click', updateFila);
        }

        // Chat
        if (elements.buttons.openChatBtn) {
            elements.buttons.openChatBtn.addEventListener('click', toggleChat);
        }

        if (elements.buttons.sendMessageBtn) {
            elements.buttons.sendMessageBtn.addEventListener('click', sendMessage);
        }

        if (elements.inputs.chatMessageInput) {
            elements.inputs.chatMessageInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    sendMessage();
                }
            });
        }
        if (elements.buttons.exportExcelBtn) {
    elements.buttons.exportExcelBtn.addEventListener('click', exportToExcel);
}

if (elements.buttons.exportExcelBtnN2) {
    elements.buttons.exportExcelBtnN2.addEventListener('click', exportToExcel);
}


        // Filtros
        if (elements.inputs.searchInput) {
            elements.inputs.searchInput.addEventListener('input', updateDashboard);
        }

        if (elements.inputs.statusFilter) {
            elements.inputs.statusFilter.addEventListener('change', updateDashboard);
        }
        
        // Anexar imagem no chat
        if (elements.inputs.chatImageInput) {
            elements.inputs.chatImageInput.addEventListener('change', handleImageUpload);
        }
    }

    /**
     * Carrega dados de exemplo para demonstração
     */
    function loadSampleData() {
        const sampleData = [
            {
                id: 1001,
                inscricao: '20230001',
                nomeTitular: 'João da Silva',
                cpfTitular: '123.456.789-00',
                plano: 'B2C',
                parcelasVencidas: false,
                carencia: false,
                nomeFalecido: 'Maria da Silva',
                localFalecimento: 'Hospital Santa Casa',
                possuiTraslado: true,
                nomeDeclarante: 'Carlos da Silva',
                telefoneDeclarante: '(31) 99999-9999',
                prestador: 'CBSF BH CONTORNO',
                telefonePrestador: '(31) 3333-3333',
                tipoAtendimento: 'Completo',
                observacoes: 'Falecimento ocorreu às 14h. Família solicita traslado urgente.',
                status: 'Pendente N2',
                dataHora: new Date(Date.now() - 3600000), // 1 hora atrás
                dataEnvioN2: new Date(Date.now() - 3600000),
                atendenteN2: '',
                historico: [{
                    acao: 'Criado por N1',
                    data: new Date(Date.now() - 3600000),
                    usuario: 'N1'
                }]
            },
            {
                id: 1002,
                inscricao: '20230002',
                nomeTitular: 'Ana Oliveira',
                cpfTitular: '987.654.321-00',
                plano: 'PRIME',
                parcelasVencidas: true,
                carencia: false,
                nomeFalecido: 'José Oliveira',
                localFalecimento: 'Residência',
                possuiTraslado: false,
                nomeDeclarante: 'Mariana Oliveira',
                telefoneDeclarante: '(31) 88888-8888',
                prestador: 'CBSF VILA VELHA',
                telefonePrestador: '(27) 4444-4444',
                tipoAtendimento: 'Somente Traslado',
                observacoes: 'Falecimento em casa. Necessário atestado de óbito.',
                status: 'Em atendimento N2',
                dataHora: new Date(Date.now() - 7200000), // 2 horas atrás
                dataEnvioN2: new Date(Date.now() - 7200000),
                atendenteN2: 'Atendente N2',
                historico: [
                    {
                        acao: 'Criado por N1',
                        data: new Date(Date.now() - 7200000),
                        usuario: 'N1'
                    },
                    {
                        acao: 'Aceito por N2',
                        data: new Date(Date.now() - 5400000), // 1.5 horas atrás
                        usuario: 'N2'
                    },
                    {
                        acao: 'Atendimento iniciado',
                        data: new Date(Date.now() - 3600000), // 1 hora atrás
                        usuario: 'N2'
                    }
                ]
            }
        ];
        
        state.atendimentos = sampleData;
        
        // Adiciona mensagens de exemplo no chat
        state.chat.messages = {
            1001: [
                {
                    sender: 'n1',
                    content: 'Bom dia, temos um caso urgente de falecimento.',
                    timestamp: new Date(Date.now() - 3500000),
                    isNew: false
                },
                {
                    sender: 'n2',
                    content: 'Entendido, estou verificando os detalhes.',
                    timestamp: new Date(Date.now() - 3400000),
                    isNew: false
                }
            ],
            1002: [
                {
                    sender: 'n1',
                    content: 'Atendimento 1002 - Falecimento em residência.',
                    timestamp: new Date(Date.now() - 7100000),
                    isNew: false
                },
                {
                    sender: 'n2',
                    content: 'Já estou cuidando deste caso.',
                    timestamp: new Date(Date.now() - 5300000),
                    isNew: false
                },
                {
                    sender: 'n2',
                    content: 'Por favor, confirme o telefone do declarante.',
                    timestamp: new Date(Date.now() - 3500000),
                    isNew: false
                }
            ]
        };
        
        updateDashboard();
        updateFila();
    }

    /**
     * Controla a exibição das telas
     * @param {string} screen - 'n1' ou 'n2'
     */
    function showScreen(screen) {
        // Verifica se as telas existem
        if (!elements.screens.n1 || !elements.screens.n2) return;

        // Esconde todas as telas
        Object.values(elements.screens).forEach(s => {
            if (s) {
                s.classList.add('hidden');
                s.classList.remove('visible');
            }
        });
        
        // Mostra a tela solicitada
        if (elements.screens[screen]) {
            elements.screens[screen].classList.remove('hidden');
            elements.screens[screen].classList.add('visible');
        }
        
        // Atualiza estilos dos botões
        updateButtonStyles(screen);
            
        // Lógica específica para cada tela
        if (screen === 'n1') {
            if (elements.forms.atendimento) {
                elements.forms.atendimento.reset();
            }
        } else if (screen === 'n2') {
            updateFila();
            const hasPending = state.atendimentos.some(a => a.status === 'Pendente N2');
            if (hasPending) playNotificationSound();
        }
        
        updateDashboard();
    }

    /**
     * Atualiza os estilos dos botões de navegação
     * @param {string} activeScreen - 'n1' ou 'n2'
     */
    function updateButtonStyles(activeScreen) {
        if (!elements.buttons.n1 || !elements.buttons.n2) return;

        if (activeScreen === 'n1') {
            elements.buttons.n1.classList.add('active');
            elements.buttons.n2.classList.remove('active');
        } else {
            elements.buttons.n2.classList.add('active');
            elements.buttons.n1.classList.remove('active');
        }
    }

    /**
     * Manipula o envio do formulário
     */
    function handleFormSubmit(e) {
        e.preventDefault();
        
        const formData = new FormData(elements.forms.atendimento);
        const novoAtendimento = {
            id: Date.now(),
            inscricao: formData.get('inscricao'),
            nomeTitular: formData.get('nomeTitular'),
            cpfTitular: formData.get('cpfTitular'),
            plano: formData.get('plano'),
            parcelasVencidas: formData.get('parcelasVencidas') === 'on',
            carencia: formData.get('carencia') === 'on',
            nomeFalecido: formData.get('nomeFalecido'),
            localFalecimento: formData.get('localFalecimento'),
            possuiTraslado: formData.get('possuiTraslado') === 'on',
            nomeDeclarante: formData.get('nomeDeclarante'),
            telefoneDeclarante: formData.get('telefoneDeclarante'),
            prestador: formData.get('prestador'),
            telefonePrestador: formData.get('telefonePrestador'),
            tipoAtendimento: formData.get('tipoAtendimento'),
            observacoes: formData.get('observacoes'),
            status: 'Pendente N2',
            dataHora: new Date(),
            dataEnvioN2: new Date(),
            atendenteN2: '',
            historico: [{
                acao: 'Criado por N1',
                data: new Date(),
                usuario: 'N1'
            }]
        };
        
        state.atendimentos.push(novoAtendimento);
        enviarParaN2(novoAtendimento);
        elements.forms.atendimento.reset();
        
        // Mostrar notificação de sucesso
        showToast('Atendimento enviado para N2 com sucesso!', 'success');
    }

    /**
     * Envia atendimento para N2 com timeout
     */
    function enviarParaN2(atendimento) {
        // Configurar timeout de 10 minutos
        state.timeoutIntervals[atendimento.id] = setTimeout(() => {
            if (atendimento.status === 'Pendente N2') {
                atendimento.status = 'Sem interação do N2';
                atendimento.historico.push({
                    acao: 'Retornado por timeout',
                    data: new Date()
                });
                updateDashboard();
                updateFila();
                
                // Mostrar notificação
                showToast(`Atendimento #${atendimento.id} retornado por falta de interação do N2`, 'warning');
            }
        }, 600000); // 10 minutos em milissegundos
        
        updateDashboard();
        updateFila();
    }

    /**
     * Atualiza a fila de atendimentos N2
     */
    function updateFila() {
        const pendentes = state.atendimentos.filter(a => a.status === 'Pendente N2');
        
        // Atualizar contador
        if (elements.containers.pendingCount) {
            elements.containers.pendingCount.textContent = `${pendentes.length} ${pendentes.length === 1 ? 'pendente' : 'pendentes'}`;
        }
        
        if (pendentes.length === 0) {
            if (elements.containers.emptyQueueMessage) {
                elements.containers.emptyQueueMessage.style.display = 'block';
            }
            if (elements.containers.filaAtendimentos) {
                elements.containers.filaAtendimentos.innerHTML = '';
            }
            return;
        }
        
        if (elements.containers.emptyQueueMessage) {
            elements.containers.emptyQueueMessage.style.display = 'none';
        }
        
        if (elements.containers.filaAtendimentos) {
            elements.containers.filaAtendimentos.innerHTML = pendentes.map(atendimento => `
                <div class="grid-item card">
                    <div class="card-body">
                        <h4>${atendimento.nomeFalecido}</h4>
                        <p><strong>Titular:</strong> ${atendimento.nomeTitular}</p>
                        <p><strong>Inscrição:</strong> ${atendimento.inscricao}</p>
                        <p><strong>Enviado:</strong> ${getTempoDecorrido(atendimento.dataHora)}</p>
                        <div class="btn-group mt-2">
                            <button class="btn btn-sm btn-info detalhes-btn" data-id="${atendimento.id}">
                                <i class="bi bi-eye-fill"></i> Detalhes
                            </button>
                            <button class="btn btn-sm btn-success aceitar-btn" data-id="${atendimento.id}">
                                <i class="bi bi-check-circle-fill"></i> Aceitar
                            </button>
                            <button class="btn btn-sm btn-danger recusar-btn" data-id="${atendimento.id}">
                                <i class="bi bi-x-circle-fill"></i> Recusar
                            </button>
                            <button class="btn btn-sm btn-warning chat-btn" data-id="${atendimento.id}">
                                <i class="bi bi-chat-left-text"></i> Chat
                            </button>
                        </div>
                    </div>
                </div>
            `).join('');
            
            // Adiciona eventos aos botões
            document.querySelectorAll('.detalhes-btn').forEach(btn => {
                btn.addEventListener('click', () => showDetalhesAtendimento(btn.dataset.id, 'n2'));
            });
            
            document.querySelectorAll('.aceitar-btn').forEach(btn => {
                btn.addEventListener('click', () => aceitarAtendimentoN2(btn.dataset.id));
            });
            
            document.querySelectorAll('.recusar-btn').forEach(btn => {
                btn.addEventListener('click', () => {
                    state.currentAtendimentoId = btn.dataset.id;
                    elements.modals.recusa.show();
                });
            });
            
            document.querySelectorAll('.chat-btn').forEach(btn => {
                btn.addEventListener('click', () => {
                    state.chat.currentChatId = btn.dataset.id;
                    openChat(btn.dataset.id);
                });
            });
        }
    }

    /**
     * Atualiza o dashboard
     */
    function updateDashboard() {
        const atendimentosFiltrados = filtrarAtendimentos();
        
        if (elements.containers.dashboardTable) {
            if (atendimentosFiltrados.length === 0) {
                elements.containers.dashboardTable.innerHTML = `
                    <tr><td colspan="7" class="text-center text-muted">Nenhum atendimento encontrado</td></tr>
                `;
            } else {
                elements.containers.dashboardTable.innerHTML = atendimentosFiltrados.map(atendimento => `
                    <tr class="${atendimento.status === 'Sem interação do N2' ? 'table-warning' : ''}">
                        <td>${atendimento.id}</td>
                        <td>${atendimento.inscricao}</td>
                        <td>${atendimento.nomeTitular}</td>
                        <td>${atendimento.nomeFalecido}</td>
                        <td><span class="status-badge ${getStatusClass(atendimento.status)}">${atendimento.status}</span></td>
                        <td>${formatDateTime(atendimento.dataEnvioN2)}</td>
                        <td>
                            <button class="btn btn-sm btn-info detalhes-btn" data-id="${atendimento.id}">
                                <i class="bi bi-eye-fill"></i> Detalhes
                            </button>
                        </td>
                    </tr>
                `).join('');
                
                // Adiciona eventos aos botões de detalhes
                document.querySelectorAll('.detalhes-btn').forEach(btn => {
                    btn.addEventListener('click', () => showDetalhesAtendimento(btn.dataset.id, 'dashboard'));
                });
            }
        }
        
        // Atualiza dashboard do N2 se estiver na tela certa
        if (elements.screens.n2 && !elements.screens.n2.classList.contains('hidden')) {
            updateN2Dashboard();
        }
    }

    /**
     * Atualiza o dashboard do N2
     */
    function updateN2Dashboard() {
        const meusAtendimentos = state.atendimentos.filter(a => 
            a.atendenteN2 === 'Atendente N2' && 
            (a.status === 'Em atendimento N2' || a.status === 'Aceito por N2')
        );
        
        if (elements.containers.n2DashboardTable) {
            if (meusAtendimentos.length === 0) {
                elements.containers.n2DashboardTable.innerHTML = `
                    <tr><td colspan="6" class="text-center text-muted">Nenhum atendimento em andamento</td></tr>
                `;
            } else {
                elements.containers.n2DashboardTable.innerHTML = meusAtendimentos.map(atendimento => `
                    <tr>
                        <td>${atendimento.id}</td>
                        <td>${atendimento.nomeFalecido}</td>
                        <td>${atendimento.nomeTitular}</td>
                        <td><span class="status-badge ${getStatusClass(atendimento.status)}">${atendimento.status}</span></td>
                        <td>${getTempoDecorrido(atendimento.dataHora)}</td>
                        <td>
                            <button class="btn btn-sm btn-info detalhes-btn" data-id="${atendimento.id}">
                                <i class="bi bi-eye-fill"></i>
                            </button>
                            ${atendimento.status === 'Aceito por N2' ? `
                                <button class="btn btn-sm btn-primary iniciar-btn" data-id="${atendimento.id}">
                                    <i class="bi bi-play-fill"></i>
                                </button>
                            ` : ''}
                            ${atendimento.status === 'Em atendimento N2' ? `
                                <button class="btn btn-sm btn-success finalizar-btn" data-id="${atendimento.id}">
                                    <i class="bi bi-check-circle-fill"></i>
                                </button>
                            ` : ''}
                            <button class="btn btn-sm btn-warning chat-btn" data-id="${atendimento.id}">
                                <i class="bi bi-chat-left-text"></i>
                            </button>
                        </td>
                    </tr>
                `).join('');
                
                // Adicionar eventos aos botões
                document.querySelectorAll('.detalhes-btn').forEach(btn => {
                    btn.addEventListener('click', () => showDetalhesAtendimento(btn.dataset.id, 'n2'));
                });
                
                document.querySelectorAll('.iniciar-btn').forEach(btn => {
                    btn.addEventListener('click', () => changeStatus(btn.dataset.id, 'Em atendimento N2'));
                });
                
                document.querySelectorAll('.finalizar-btn').forEach(btn => {
                    btn.addEventListener('click', () => changeStatus(btn.dataset.id, 'Concluído'));
                });
                
                document.querySelectorAll('.chat-btn').forEach(btn => {
                    btn.addEventListener('click', () => {
                        state.chat.currentChatId = btn.dataset.id;
                        openChat(btn.dataset.id);
                    });
                });
            }
        }
    }

    /**
     * Mostra os detalhes de um atendimento
     */
    function showDetalhesAtendimento(id, source) {
        const atendimento = state.atendimentos.find(a => a.id == id);
        if (!atendimento) return;
        
        state.currentAtendimentoId = id;
        
        const modalBody = elements.modals.detalhes._element.querySelector('.modal-body');
        if (modalBody) {
            modalBody.innerHTML = generateDetalhesHtml(atendimento);
            elements.modals.detalhes.show();
        }
    }

    /**
     * Gera o HTML para os detalhes do atendimento
     */
    function generateDetalhesHtml(atendimento) {
        // Função para destacar campos importantes
        const highlightIfTrue = (value, label) => {
            return value ? `<div class="detail-item highlight-field">
                              <span class="detail-label">${label}:</span>
                              <span class="detail-value">Sim</span>
                           </div>` 
                        : `<div class="detail-item">
                              <span class="detail-label">${label}:</span>
                              <span class="detail-value">Não</span>
                           </div>`;
        };

        // Função para criar itens de detalhe normais
        const detailItem = (label, value, defaultValue = 'Não informado') => {
            return `<div class="detail-item">
                      <span class="detail-label">${label}:</span>
                      <span class="detail-value">${value || defaultValue}</span>
                   </div>`;
        };

        return `
            <div class="details-container">
                <div class="details-section">
                    <h5 class="section-title"><i class="bi bi-card-heading"></i> INSCRIÇÃO</h5>
                    ${detailItem('Número', atendimento.inscricao)}
                </div>

                <div class="details-section">
                    <h5 class="section-title"><i class="bi bi-person-badge"></i> TITULAR</h5>
                    ${detailItem('Nome', atendimento.nomeTitular)}
                    ${detailItem('CPF', atendimento.cpfTitular)}
                    ${detailItem('Plano', atendimento.plano)}
                    ${highlightIfTrue(atendimento.parcelasVencidas, 'Parcelas Vencidas')}
                    ${highlightIfTrue(atendimento.carencia, 'Carência')}
                </div>

                <div class="details-section">
                    <h5 class="section-title"><i class="bi bi-person-x"></i> FALECIDO</h5>
                    ${detailItem('Nome', atendimento.nomeFalecido)}
                    ${detailItem('Local do Falecimento', atendimento.localFalecimento)}
                    ${detailItem('Grau de Parentesco', atendimento.grauParentesco)}
                    ${highlightIfTrue(atendimento.possuiTraslado, 'Possui Traslado')}
                </div>

                <div class="details-section">
                    <h5 class="section-title"><i class="bi bi-person-lines-fill"></i> DECLARANTE</h5>
                    ${detailItem('Nome', atendimento.nomeDeclarante)}
                    ${detailItem('CPF', atendimento.cpfDeclarante)}
                    ${detailItem('Grau de Parentesco', atendimento.grauParentescoDeclarante)}
                    ${detailItem('Telefone', atendimento.telefoneDeclarante)}
                </div>

                <div class="details-section">
                    <h5 class="section-title"><i class="bi bi-building"></i> PRESTADOR</h5>
                    ${detailItem('Nome', atendimento.prestador)}
                    ${detailItem('Telefone', atendimento.telefonePrestador)}
                    ${detailItem('Tipo de Atendimento', atendimento.tipoAtendimento)}
                </div>

                <div class="details-section">
                    <h5 class="section-title"><i class="bi bi-chat-left-text"></i> OBSERVAÇÕES</h5>
                    <div class="observacoes">${atendimento.observacoes || 'Nenhuma observação registrada'}</div>
                </div>

                <div class="details-section">
                    <h5 class="section-title"><i class="bi bi-clock-history"></i> HISTÓRICO</h5>
                    <div class="historico-container">
                        ${atendimento.historico ? atendimento.historico.map(item => `
                            <div class="historico-item">
                                <div class="historico-header">
                                    <span class="historico-acao">${item.acao}</span>
                                    <span class="historico-data">${formatDateTime(item.data)}${item.usuario ? ` por ${item.usuario}` : ''}</span>
                                </div>
                                ${item.motivo ? `<div class="historico-motivo">Motivo: ${item.motivo}</div>` : ''}
                            </div>
                        `).join('') : '<div class="historico-item">Nenhum histórico registrado</div>'}
                    </div>
                </div>
            </div>
        `;
    }

    /**
     * Altera o status de um atendimento
     */
    function changeStatus(id, status) {
        const index = state.atendimentos.findIndex(a => a.id == id);
        if (index === -1) return;
        
        const atendimento = state.atendimentos[index];
        const oldStatus = atendimento.status;
        atendimento.status = status;
        
        // Limpar timeout se existir
        if (state.timeoutIntervals[id]) {
            clearTimeout(state.timeoutIntervals[id]);
            delete state.timeoutIntervals[id];
        }
        
        // Lógica específica para cada status
        if (status === 'Aceito por N2') {
            atendimento.atendenteN2 = 'Atendente N2';
            atendimento.historico.push({
                acao: 'Aceito por N2',
                data: new Date(),
                usuario: 'N2'
            });
            showToast(`Atendimento #${id} aceito com sucesso!`, 'success');
        } else if (status === 'Em atendimento N2') {
            atendimento.historico.push({
                acao: 'Atendimento iniciado',
                data: new Date(),
                usuario: 'N2'
            });
            showToast(`Atendimento #${id} iniciado!`, 'info');
        } else if (status === 'Concluído') {
            atendimento.historico.push({
                acao: 'Atendimento concluído',
                data: new Date(),
                usuario: 'N2'
            });
            showToast(`Atendimento #${id} concluído com sucesso!`, 'success');
        } else if (status === 'Recusado por N2') {
            atendimento.historico.push({
                acao: 'Recusado por N2',
                data: new Date(),
                usuario: 'N2',
                motivo: elements.inputs.motivoRecusa.value
            });
            showToast(`Atendimento #${id} recusado.`, 'warning');
        }
        
        updateDashboard();
        updateFila();
    }

    /**
     * Aceita um atendimento no N2
     */
    function aceitarAtendimentoN2(id) {
        changeStatus(id, 'Aceito por N2');
    }

    /**
     * Confirma a recusa de um atendimento
     */
    function confirmarRecusa() {
        const motivo = elements.inputs.motivoRecusa.value;
        if (!motivo) {
            showToast('Por favor, informe o motivo da recusa.', 'danger');
            return;
        }
        
        changeStatus(state.currentAtendimentoId, 'Recusado por N2');
        elements.inputs.motivoRecusa.value = '';
        elements.modals.recusa.hide();
    }

    /**
     * Retorna a classe CSS para o status
     */
    function getStatusClass(status) {
        return {
            'Pendente N2': 'status-Pendente-N2',
            'Em atendimento N2': 'status-Em-atendimento-N2',
            'Recusado por N2': 'status-Recusado-por-N2',
            'Sem interação do N2': 'status-Sem-interação-do-N2',
            'Aceito por N2': 'status-aceito',
            'Concluído': 'status-aceito'
        }[status] || '';
    }

    /**
     * Calcula o tempo decorrido desde a criação do atendimento
     */
    function getTempoDecorrido(dataHora) {
        const minutos = Math.floor((new Date() - new Date(dataHora)) / 60000);
        return minutos < 1 ? 'Agora mesmo' 
             : minutos < 60 ? `${minutos} min atrás` 
             : `${Math.floor(minutos/60)} h atrás`;
    }

    /**
     * Formata data e hora
     */
    function formatDateTime(date) {
        if (!date) return '';
        const d = new Date(date);
        return d.toLocaleDateString('pt-BR') + ' ' + d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
    }

    /**
     * Filtra atendimentos
     */
    function filtrarAtendimentos() {
        const termo = elements.inputs.searchInput ? elements.inputs.searchInput.value.toLowerCase() : '';
        const status = elements.inputs.statusFilter ? elements.inputs.statusFilter.value : 'todos';
        
        return state.atendimentos.filter(atendimento => {
            const matchStatus = status === 'todos' || atendimento.status === status;
            const matchSearch = !termo || 
                atendimento.inscricao.toLowerCase().includes(termo) ||
                atendimento.nomeTitular.toLowerCase().includes(termo) ||
                atendimento.nomeFalecido.toLowerCase().includes(termo) ||
                (atendimento.prestador && atendimento.prestador.toLowerCase().includes(termo));
            
            return matchStatus && matchSearch;
        });
    }

    /**
     * Toca som de notificação
     */
    function playNotificationSound() {
        const audio = new Audio('https://www.soundjay.com/buttons/sounds/button-09.mp3');
        audio.volume = 0.3;
        audio.play().catch(e => console.log('Notificação sonora não pode ser reproduzida'));
    }

    /**
     * Mostra uma notificação toast
     */
    function showToast(message, type = 'info') {
        const toastContainer = document.createElement('div');
        toastContainer.className = 'position-fixed bottom-0 end-0 p-3';
        toastContainer.style.zIndex = '1100';
        
        const toastHtml = `
            <div class="toast show align-items-center text-white bg-${type} border-0" role="alert" aria-live="assertive" aria-atomic="true">
                <div class="d-flex">
                    <div class="toast-body">
                        ${message}
                    </div>
                    <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast" aria-label="Close"></button>
                </div>
            </div>
        `;
        
        toastContainer.innerHTML = toastHtml;
        document.body.appendChild(toastContainer);
        
        // Remove após 5 segundos
        setTimeout(() => {
            toastContainer.remove();
        }, 5000);
    }

    /**
     * Alterna o chat entre aberto e fechado
     */
    function toggleChat() {
        if (state.chat.isChatOpen) {
            elements.modals.chat.hide();
            state.chat.isChatOpen = false;
        } else {
            showChatAtendimentosList();
            state.chat.isChatOpen = true;
        }
    }

    /**
     * Mostra a lista de atendimentos para selecionar qual conversar
     */
    function showChatAtendimentosList() {
        const modalBody = elements.modals.chat._element.querySelector('.modal-body');
        if (!modalBody) return;
        
        modalBody.innerHTML = `
            <div class="p-3">
                <h5 class="mb-3">Selecione um atendimento para conversar</h5>
                <div class="list-group mt-3" id="chatAtendimentosList">
                    ${state.atendimentos.filter(a => 
                        a.status === 'Pendente N2' || 
                        a.status === 'Em atendimento N2' || 
                        a.status === 'Aceito por N2'
                    ).map(atendimento => `
                        <a href="#" class="list-group-item list-group-item-action d-flex justify-content-between align-items-center chat-atendimento-item" data-id="${atendimento.id}">
                            <div>
                                <strong>#${atendimento.id}</strong> - ${atendimento.nomeFalecido}
                                <div class="text-muted small">${atendimento.nomeTitular}</div>
                            </div>
                            <span class="badge ${getStatusClass(atendimento.status)}">${atendimento.status}</span>
                        </a>
                    `).join('')}
                </div>
            </div>
        `;
        
        // Adiciona eventos aos itens da lista
        document.querySelectorAll('.chat-atendimento-item').forEach(item => {
            item.addEventListener('click', (e) => {
                e.preventDefault();
                openChat(item.dataset.id);
            });
        });
        
        elements.modals.chat.show();
    }

    /**
     * Abre o chat para um atendimento específico
     */
    function openChat(atendimentoId) {
        state.chat.currentChatId = atendimentoId;
        const atendimento = state.atendimentos.find(a => a.id == atendimentoId);
        if (!atendimento) return;
        
        // Atualiza o header do chat
        elements.containers.currentChatAtendimentoId.textContent = atendimentoId;
        elements.containers.chatStatusBadge.textContent = atendimento.status;
        elements.containers.chatStatusBadge.className = `badge ${getStatusClass(atendimento.status)}`;
        
        // Inicializa mensagens se não existirem
        if (!state.chat.messages[atendimentoId]) {
            state.chat.messages[atendimentoId] = [];
        }
        
        // Configura o modal para mostrar o chat
        const modalBody = elements.modals.chat._element.querySelector('.modal-body');
        if (modalBody) {
            modalBody.innerHTML = `
                <div class="chat-container">
                    <div class="chat-header d-flex justify-content-between align-items-center">
                        <span id="chatAtendimentoId">Atendimento: #<span id="currentChatAtendimentoId">${atendimentoId}</span></span>
                        <span class="badge ${getStatusClass(atendimento.status)}" id="chatStatusBadge">${atendimento.status}</span>
                    </div>
                    <div class="chat-messages" id="chatMessages">
                        <!-- Mensagens serão inseridas aqui -->
                    </div>
                    <div class="chat-input p-3 border-top">
                        <div class="input-group">
                            <input type="text" class="form-control" id="chatMessageInput" placeholder="Digite sua mensagem...">
                            <button class="btn btn-primary" id="sendMessageBtn">
                                <i class="bi bi-send-fill"></i>
                            </button>
                        </div>
                        <div class="mt-2">
                            <input type="file" id="chatImageInput" accept="image/*" style="display: none;">
                            <button class="btn btn-sm btn-outline-secondary" id="attachImageBtn">
                                <i class="bi bi-image"></i> Anexar Imagem
                            </button>
                        </div>
                    </div>
                </div>
            `;
            
            // Reatribui os event listeners
            elements.containers.chatMessages = document.getElementById('chatMessages');
            elements.inputs.chatMessageInput = document.getElementById('chatMessageInput');
            elements.buttons.sendMessageBtn = document.getElementById('sendMessageBtn');
            const attachImageBtn = document.getElementById('attachImageBtn');
            const chatImageInput = document.getElementById('chatImageInput');
            
            elements.buttons.sendMessageBtn.addEventListener('click', sendMessage);
            elements.inputs.chatMessageInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    sendMessage();
                }
            });
            
            attachImageBtn.addEventListener('click', () => {
                chatImageInput.click();
            });
            
            chatImageInput.addEventListener('change', handleImageUpload);
            
            // Atualiza as mensagens
            updateChatMessages();
            elements.modals.chat.show();
        }
    }

    /**
     * Manipula o upload de imagens no chat
     */
    function handleImageUpload(e) {
        const file = e.target.files[0];
        if (!file) return;
        
        const reader = new FileReader();
        reader.onload = (event) => {
            const atendimentoId = state.chat.currentChatId;
            const currentScreen = elements.screens.n1.classList.contains('hidden') ? 'n2' : 'n1';
            
            const newMessage = {
                sender: currentScreen,
                content: `<img src="${event.target.result}" style="max-width: 100%; border-radius: 8px;">`,
                timestamp: new Date(),
                isNew: true,
                isImage: true
            };
            
            if (!state.chat.messages[atendimentoId]) {
                state.chat.messages[atendimentoId] = [];
            }
            
            state.chat.messages[atendimentoId].push(newMessage);
            updateChatMessages();
            
            // Limpa o input de arquivo
            e.target.value = '';
        };
        reader.readAsDataURL(file);
    }

    /**
     * Atualiza as mensagens do chat na interface
     */
    function updateChatMessages() {
        if (!state.chat.currentChatId || !elements.containers.chatMessages) return;
        
        const messages = state.chat.messages[state.chat.currentChatId] || [];
        
        elements.containers.chatMessages.innerHTML = messages.map(msg => `
            <div class="message message-${msg.sender} ${msg.isNew ? 'new-message' : ''}">
                <div class="message-header">
                    ${msg.sender === 'n1' ? 'N1' : 'N2'}
                    <span class="message-time">${formatTime(msg.timestamp)}</span>
                </div>
                <div class="message-content">${msg.content}</div>
            </div>
        `).join('');
        
        // Remove a flag de nova mensagem após exibir
        messages.forEach(msg => msg.isNew = false);
        
        // Rola para baixo automaticamente
        scrollChatToBottom();
    }

    /**
     * Rola o chat para a mensagem mais recente
     */
    function scrollChatToBottom() {
        if (elements.containers.chatMessages) {
            elements.containers.chatMessages.scrollTop = elements.containers.chatMessages.scrollHeight;
        }
    }

    /**
     * Envia uma mensagem no chat
     */
    function sendMessage() {
        if (!state.chat.currentChatId || !elements.inputs.chatMessageInput) return;
        
        const messageText = elements.inputs.chatMessageInput.value.trim();
        if (!messageText) return;
        
        // Determina o remetente baseado na tela atual
        const currentScreen = elements.screens.n1.classList.contains('hidden') ? 'n2' : 'n1';
        
        const newMessage = {
            sender: currentScreen,
            content: messageText,
            timestamp: new Date(),
            isNew: true
        };
        
        // Adiciona a mensagem ao histórico
        if (!state.chat.messages[state.chat.currentChatId]) {
            state.chat.messages[state.chat.currentChatId] = [];
        }
        
        state.chat.messages[state.chat.currentChatId].push(newMessage);
        
        // Atualiza a interface
        elements.inputs.chatMessageInput.value = '';
        updateChatMessages();
        
        // Adiciona ao histórico do atendimento
        const atendimentoIndex = state.atendimentos.findIndex(a => a.id == state.chat.currentChatId);
        if (atendimentoIndex !== -1) {
            state.atendimentos[atendimentoIndex].historico.push({
                acao: `Mensagem enviada por ${currentScreen.toUpperCase()}`,
                data: new Date(),
                usuario: currentScreen.toUpperCase(),
                motivo: messageText
            });
        }
        
        // Incrementa contador de mensagens não lidas se o chat não estiver aberto
        if (!state.chat.isChatOpen) {
            state.chat.unreadCount++;
            updateUnreadBadge();
        }
    }

    /**
     * Formata a hora para exibição
     */
    function formatTime(date) {
        const d = new Date(date);
        return d.toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' });
    }

    /**
     * Atualiza o badge de mensagens não lidas
     */
    function updateUnreadBadge() {
        if (!elements.containers.unreadMessagesBadge) return;
        
        if (state.chat.unreadCount > 0) {
            elements.containers.unreadMessagesBadge.style.display = 'flex';
            elements.containers.unreadMessagesBadge.textContent = state.chat.unreadCount > 9 ? '9+' : state.chat.unreadCount;
        } else {
            elements.containers.unreadMessagesBadge.style.display = 'none';
        }
    }

    function exportToExcel() {
    try {
        // Cria uma matriz com os dados
        const data = [
            // Cabeçalhos
            ['ID', 'Inscrição', 'Titular', 'Falecido', 'Status', 'Data/Hora', 'Tipo Atendimento', 'Prestador', 'Observações'],
            // Dados
            ...state.atendimentos.map(atendimento => [
                atendimento.id,
                atendimento.inscricao,
                atendimento.nomeTitular,
                atendimento.nomeFalecido,
                atendimento.status,
                formatDateTime(atendimento.dataHora),
                atendimento.tipoAtendimento,
                atendimento.prestador,
                atendimento.observacoes || 'Nenhuma observação' // Adiciona tratamento para valores nulos
            ])
        ];

        // Cria uma nova workbook
        const wb = XLSX.utils.book_new();
        // Converte os dados para worksheet
        const ws = XLSX.utils.aoa_to_sheet(data);
        // Adiciona o worksheet à workbook
        XLSX.utils.book_append_sheet(wb, ws, "Atendimentos");
        
        // Gera o arquivo Excel e faz o download
        const date = new Date().toISOString().slice(0, 10);
        XLSX.writeFile(wb, `atendimentos_${date}.xlsx`);
        
        showToast('Exportação para Excel concluída!', 'success');
    } catch (error) {
        console.error('Erro ao exportar para Excel:', error);
        showToast('Erro ao exportar para Excel', 'danger');
    }
}

    // Inicia a aplicação
    init();
});
  
     

  
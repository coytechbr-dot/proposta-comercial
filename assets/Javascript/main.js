// assets/Javascript/main.js
document.addEventListener('DOMContentLoaded', () => {
  // Mobile Menu Toggle
  const menuBtn = document.getElementById('mobile-menu-btn');
  const mobileMenu = document.getElementById('mobile-menu');
  const mobileMenuCloseLinks = document.querySelectorAll('.mobile-nav-link');

  if (menuBtn && mobileMenu) {
    menuBtn.addEventListener('click', () => {
      const isExpanded = menuBtn.getAttribute('aria-expanded') === 'true';
      menuBtn.setAttribute('aria-expanded', !isExpanded);
      mobileMenu.classList.toggle('active');
      menuBtn.textContent = isExpanded ? '☰' : '✕';
    });

    mobileMenuCloseLinks.forEach(link => {
      link.addEventListener('click', () => {
        mobileMenu.classList.remove('active');
        menuBtn.setAttribute('aria-expanded', 'false');
        menuBtn.textContent = '☰';
      });
    });
  }

  // Smooth Scroll & Active Nav Spy
  const navLinks = document.querySelectorAll('.nav-spy-link, .capsule-nav a');
  const sections = document.querySelectorAll('section[id]');
  const siteHeader = document.querySelector('.site-header');

  let lastScrollY = window.scrollY;
  const hideThreshold = 180; // Navbar acompanha os primeiros 180px e depois sobe suavemente

  function onScroll() {
    const currentScrollY = window.scrollY;

    // Navbar acompanha um pouco e depois desaparece
    if (siteHeader) {
      if (currentScrollY > hideThreshold) {
        siteHeader.classList.add('nav-hidden');
      } else {
        siteHeader.classList.remove('nav-hidden');
      }
    }

    lastScrollY = currentScrollY;

    // Active Section Spy
    const scrollPos = currentScrollY + 140;
    sections.forEach(sec => {
      const top = sec.offsetTop;
      const height = sec.offsetHeight;
      const id = sec.getAttribute('id');
      if (scrollPos >= top && scrollPos < top + height) {
        navLinks.forEach(link => {
          if (link.getAttribute('href') === `#${id}`) {
            link.classList.add('active');
          } else {
            link.classList.remove('active');
          }
        });
      }
    });
  }

  window.addEventListener('scroll', onScroll, { passive: true });
  onScroll(); // initial state check

  // Lazy loading IntersectionObserver for external image slots or deferred media
  const lazyImages = document.querySelectorAll('img[loading="lazy"]');
  if ('IntersectionObserver' in window) {
    const imgObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          const img = entry.target;
          if (img.dataset.src) {
            img.src = img.dataset.src;
          }
          observer.unobserve(img);
        }
      });
    }, { rootMargin: '100px' });

    lazyImages.forEach(img => imgObserver.observe(img));
  }

  // Função genérica reutilizável para tabs interativas de showcases
  function initShowcaseTabs(config) {
    const {
      tabsSelector,
      headingId,
      descId,
      imgId,
      pillId,
      prevBtnSelector,
      nextBtnSelector,
      dotsContainerSelector,
      counterSelector,
      dataMap
    } = config;

    const tabs = Array.from(document.querySelectorAll(tabsSelector));
    const heading = document.getElementById(headingId);
    const desc = document.getElementById(descId);
    const img = document.getElementById(imgId);
    const pill = pillId ? document.getElementById(pillId) : null;
    const prevBtn = prevBtnSelector ? document.querySelector(prevBtnSelector) : null;
    const nextBtn = nextBtnSelector ? document.querySelector(nextBtnSelector) : null;
    const dotsContainer = dotsContainerSelector ? document.querySelector(dotsContainerSelector) : null;
    const counterEl = counterSelector ? document.querySelector(counterSelector) : null;

    if (!tabs.length || !heading || !desc || !img) return;

    const keys = Object.keys(dataMap);
    let currentIndex = 0;

    // Criar dots se houver dotsContainer
    if (dotsContainer) {
      dotsContainer.innerHTML = '';
      keys.forEach((k, idx) => {
        const dot = document.createElement('button');
        dot.type = 'button';
        dot.className = 'carousel-dot-btn' + (idx === 0 ? ' active' : '');
        dot.setAttribute('aria-label', 'Slide ' + (idx + 1));
        dot.addEventListener('click', () => goToIndex(idx));
        dotsContainer.appendChild(dot);
      });
    }

    function updateCounter() {
      if (counterEl) {
        counterEl.textContent = (currentIndex + 1) + ' / ' + keys.length;
      }
    }

    function goToIndex(idx) {
      if (idx < 0) idx = keys.length - 1;
      if (idx >= keys.length) idx = 0;
      currentIndex = idx;

      const key = keys[currentIndex];
      const item = dataMap[key];
      if (!item) return;

      // Atualizar tabs
      tabs.forEach((t, i) => {
        if (i === currentIndex) {
          t.classList.add('active');
          t.style.background = 'var(--color-primary)';
          t.style.borderColor = 'var(--color-primary)';
          t.style.color = '#fff';
          t.style.fontWeight = '600';
        } else {
          t.classList.remove('active');
          t.style.background = '#fff';
          t.style.borderColor = '#D3E2EC';
          t.style.color = 'var(--color-text-main)';
          t.style.fontWeight = '500';
        }
      });

      // Atualizar dots
      if (dotsContainer) {
        const dots = dotsContainer.querySelectorAll('.carousel-dot-btn');
        dots.forEach((d, i) => {
          if (i === currentIndex) d.classList.add('active');
          else d.classList.remove('active');
        });
      }

      updateCounter();

      // Transição suave
      heading.style.opacity = '0';
      desc.style.opacity = '0';
      img.style.opacity = '0';

      setTimeout(() => {
        if (pill && item.pill) pill.textContent = item.pill;
        heading.textContent = item.title;
        desc.textContent = item.desc;
        if (item.img) img.src = item.img;

        heading.style.opacity = '1';
        desc.style.opacity = '1';
        img.style.opacity = '1';
      }, 160);
    }

    // Eventos nas tabs
    tabs.forEach((tab, i) => {
      tab.addEventListener('click', () => goToIndex(i));
    });

    // Eventos prev / next
    if (prevBtn) {
      prevBtn.addEventListener('click', (e) => {
        e.preventDefault();
        goToIndex(currentIndex - 1);
      });
    }
    if (nextBtn) {
      nextBtn.addEventListener('click', (e) => {
        e.preventDefault();
        goToIndex(currentIndex + 1);
      });
    }

    updateCounter();
  }

  // 1. CRM Solar de Campo (Fase 1 · Módulo 02)
  initShowcaseTabs({
    tabsSelector: '.crm-tab-pill',
    prevBtnSelector: '#crm-prev-btn',
    nextBtnSelector: '#crm-next-btn',
    dotsContainerSelector: '#crm-carousel-dots',
    counterSelector: '#crm-carousel-counter',
    headingId: 'showcase-crm-heading',
    descId: 'crm-feature-desc',
    imgId: 'crm-showcase-img',
    pillId: 'crm-feature-pill',
    dataMap: {
      kanban: {
        pill: 'Funil Kanban',
        title: 'Do primeiro contato à proposta assinada',
        desc: 'O consultor move o card no funil Kanban pelo celular, acompanha etapas de negociação e gera a proposta solar completa na frente do cliente em segundos.',
        img: 'assets/imagem/feat-01-kanban.jpg'
      },
      gps: {
        pill: 'Check-in Auditado',
        title: 'Auditoria de visita em campo por geolocalização',
        desc: 'Validação obrigatória de presença física no telhado do cliente via GPS com trava de raio de distância, garantindo que o consultor realizou a vistoria técnica no local exato.',
        img: 'assets/imagem/card-bg-tempo-real.webp'
      },
      upload: {
        pill: 'Vistoria & Documentos',
        title: 'Upload instantâneo de faturas e fotos do telhado',
        desc: 'Captura fotográfica do padrão de entrada, disjuntores e área de telhado direto pelo celular, anexando automaticamente à conta de energia para dimensionamento pelo engenheiro.',
        img: 'assets/imagem/floating-widget-bi.webp'
      }
    }
  });

  // 2. Gerador de Propostas (Fase 1 · Módulo 03)
  initShowcaseTabs({
    tabsSelector: '.prop-tab-pill',
    prevBtnSelector: '#prop-prev-btn',
    nextBtnSelector: '#prop-next-btn',
    dotsContainerSelector: '#prop-carousel-dots',
    counterSelector: '#prop-carousel-counter',
    headingId: 'showcase-prop-heading',
    descId: 'prop-feature-desc',
    imgId: 'prop-showcase-img',
    pillId: 'prop-feature-pill',
    dataMap: {
      pdf: {
        pill: 'PDF Oficial DCO',
        title: 'Propostas técnicas em menos de 10 segundos',
        desc: 'Geração de PDF com identidade visual da DCO Solar, memorial de cálculo de payback, economia mensal e estimativa de geração sem depender de planilhas de Excel.',
        img: 'assets/imagem/feat-04-pdf.jpg'
      },
      wpp: {
        pill: 'Disparo Instantâneo',
        title: 'Envio imediato no WhatsApp do cliente',
        desc: 'Assim que a proposta é gerada, uma mensagem personalizada com link direto e anexo em PDF de alta qualidade é disparada na conversa do WhatsApp do cliente.',
        img: 'assets/imagem/card-bg-tempo-real.webp'
      },
      margem: {
        pill: 'Precificação Inteligente',
        title: 'Cálculo automático de comissões e margem líquida',
        desc: 'Tabelas dinâmicas por faixa de kWp e tipo de estrutura (telhado cerâmico, fibrocimento, solo), com trava de margem mínima para proteger a rentabilidade da DCO.',
        img: 'assets/imagem/card-bg-produtividade.webp'
      }
    }
  });

  // 3. Inteligência de Mercado (Fase 2 · Módulo 01)
  initShowcaseTabs({
    tabsSelector: '.radar-tab-pill',
    prevBtnSelector: '#radar-prev-btn',
    nextBtnSelector: '#radar-next-btn',
    dotsContainerSelector: '#radar-carousel-dots',
    counterSelector: '#radar-carousel-counter',
    headingId: 'showcase-radar-heading',
    descId: 'radar-feature-desc',
    imgId: 'radar-showcase-img',
    pillId: 'radar-feature-pill',
    dataMap: {
      telhados: {
        pill: 'Captação Ativa',
        title: 'Mapeamento georreferenciado de alto consumo',
        desc: 'Identificação visual e ativa de residências de condomínios fechados, galpões e comércios locais de alta fatura, além de usinas solares já instaladas que estão sem assistência técnica.',
        img: 'assets/imagem/card-bg-tempo-real.webp'
      },
      desassistidas: {
        pill: 'Usinas Desassistidas',
        title: 'Captação de clientes abandonados pelo integrador',
        desc: 'Mapeamento de sistemas solares já existentes na região cujas empresas instaladoras faliram ou não prestam suporte, abrindo porta de entrada imediata via O&M e ampliação.',
        img: 'assets/imagem/card-bg-retrabalho.webp'
      },
      rotas: {
        pill: 'Roteirização Inteligente',
        title: 'Roteirização de visitas em campo por bairro',
        desc: 'Agrupamento inteligente de clientes potenciais e agendamentos no mesmo condomínio ou setor, otimizando o deslocamento do time comercial e dobrando visitas diárias.',
        img: 'assets/imagem/card-bg-tempo.webp'
      }
    }
  });

  // 4. Canal de Indicações (Fase 2 · Módulo 04)
  initShowcaseTabs({
    tabsSelector: '.indica-tab-pill',
    prevBtnSelector: '#indica-prev-btn',
    nextBtnSelector: '#indica-next-btn',
    dotsContainerSelector: '#indica-carousel-dots',
    counterSelector: '#indica-carousel-counter',
    headingId: 'showcase-indica-heading',
    descId: 'indica-feature-desc',
    imgId: 'indica-showcase-img',
    pillId: 'indica-feature-pill',
    dataMap: {
      link: {
        pill: 'Canal de Indicações',
        title: 'Motor de indicações e parceiros homologados',
        desc: 'Link exclusivo e auditado para eletricistas, corretores, clientes antigos e parceiros indicarem oportunidades com cálculo e pagamento automatizado de comissões por kWp fechado.',
        img: 'assets/imagem/feat-10-link.jpg'
      },
      comissao: {
        pill: 'Bonificação Transparente',
        title: 'Rastreamento em tempo real do status da indicação',
        desc: 'O indicador acompanha pelo próprio smartphone quando o lead fez visita, quando a proposta foi assinada e o dia exato do pagamento de sua bonificação.',
        img: 'assets/imagem/card-bg-produtividade.webp'
      },
      notif: {
        pill: 'Automação WhatsApp',
        title: 'Avisos automáticos a cada avanço no funil',
        desc: 'Régua de mensagens automáticas que avisa o parceiro no WhatsApp: "Sua indicação acabou de assinar o contrato! Bônus programado com sucesso."',
        img: 'assets/imagem/card-bg-tempo-real.webp'
      }
    }
  });

  // 5. Telemetria Zabbix + Grafana (Fase 3 · Módulo 05)
  initShowcaseTabs({
    tabsSelector: '.noc-tab-pill',
    prevBtnSelector: '#noc-prev-btn',
    nextBtnSelector: '#noc-next-btn',
    dotsContainerSelector: '#noc-carousel-dots',
    counterSelector: '#noc-carousel-counter',
    headingId: 'showcase-noc-heading',
    descId: 'noc-feature-desc',
    imgId: 'noc-showcase-img',
    pillId: 'noc-feature-pill',
    dataMap: {
      zabbix: {
        pill: 'Operação NOC 24/7',
        title: 'Todas as usinas e marcas em um único painel',
        desc: 'Monitoramento contínuo com Zabbix coletando telemetria em tempo real e dashboards executivos no Grafana. Quando um inversor para ou perde rendimento, a DCO sabe antes do cliente.',
        img: 'assets/imagem/card-bg-produtividade.webp'
      },
      alertas: {
        pill: 'Alertas Proativos',
        title: 'Notificação imediata no WhatsApp da equipe técnica',
        desc: 'Sem necessidade de ficar olhando telas: parou de gerar ou houve subgeração anormal na usina, o sistema dispara aviso direto com marca, modelo e endereço da usina.',
        img: 'assets/imagem/card-bg-tempo-real.webp'
      },
      unificado: {
        pill: 'Central Multimarcas',
        title: 'Fim dos logins em dezenas de portais de fabricantes',
        desc: 'Deye, Growatt, Solis, Sungrow, Huawei, GoodWe centralizados em um único banco de dados, com histórico de geração, temperatura e alertas unificados.',
        img: 'assets/imagem/card-bg-retrabalho.webp'
      }
    }
  });

  // 6. Área do Cliente & Recorrência (Fase 3 · Módulo 06)
  initShowcaseTabs({
    tabsSelector: '.cliente-tab-pill',
    prevBtnSelector: '#cliente-prev-btn',
    nextBtnSelector: '#cliente-next-btn',
    dotsContainerSelector: '#cliente-carousel-dots',
    counterSelector: '#cliente-carousel-counter',
    headingId: 'showcase-cliente-heading',
    descId: 'cliente-feature-desc',
    imgId: 'cliente-showcase-img',
    pillId: 'cliente-feature-pill',
    dataMap: {
      relatorio: {
        pill: 'Pós-Venda & Recorrência',
        title: 'Área do cliente e contratos de manutenção preventiva',
        desc: 'Envio mensal automatizado do relatório de economia gerada diretamente no WhatsApp do cliente, com canal de solicitação de manutenção e upsell contínuo de baterias e expansão.',
        img: 'assets/imagem/card-bg-tempo.webp'
      },
      planos: {
        pill: 'Planos O&M',
        title: 'Receita recorrente com assinaturas de manutenção',
        desc: 'Contratos mensais/trimestrais para limpeza de módulos, reaperto de conexões e checagem termográfica com agendamento automático pelo portal do cliente.',
        img: 'assets/imagem/card-bg-produtividade.webp'
      },
      retencao: {
        pill: 'Retenção & Expansão',
        title: 'Canal de expansão e upgrades de baterias',
        desc: 'Quando o consumo do cliente aumenta ou a tarifa sobe, o sistema sugere proativamente ampliação do sistema solar ou inclusão de bancos de baterias.',
        img: 'assets/imagem/floating-widget-bi.webp'
      }
    }
  });

  // ==============================================================
  // CONTROLADOR SEQUENCIAL DA APRESENTAÇÃO EXECUTIVA (BOTÃO PRÓXIMO)
  // ==============================================================
  const floatingBtn = document.getElementById('next-step-floating-btn');
  const floatingBtnLabel = document.getElementById('floating-btn-label');

  if (floatingBtn) {
    const presentationSteps = [
      { type: 'scroll', target: '#objetivos', label: 'Objetivos DCO' },
      { type: 'scroll', target: '#impacto-operacao', label: 'Resultados & Metas' },
      { type: 'scroll', target: '#modulos', label: '6 Módulos' },
      { type: 'scroll', target: '#fase-1-bloco', label: 'Fase 1: Motor Comercial' },
      { type: 'tab', target: '#crm-campo', tabIndex: 0, pillClass: '.crm-tab-pill', label: 'CRM: Funil Kanban' },
      { type: 'tab', target: '#crm-campo', tabIndex: 1, pillClass: '.crm-tab-pill', label: 'CRM: Check-in GPS' },
      { type: 'tab', target: '#crm-campo', tabIndex: 2, pillClass: '.crm-tab-pill', label: 'CRM: Upload Fotos' },
      { type: 'tab', target: '#propostas-bi', tabIndex: 0, pillClass: '.prop-tab-pill', label: 'Propostas: PDF Oficial' },
      { type: 'tab', target: '#propostas-bi', tabIndex: 1, pillClass: '.prop-tab-pill', label: 'Propostas: WhatsApp' },
      { type: 'tab', target: '#propostas-bi', tabIndex: 2, pillClass: '.prop-tab-pill', label: 'Propostas: Comissões' },
      { type: 'scroll', target: '#fase-2-bloco', label: 'Fase 2: Captação Ativa' },
      { type: 'tab', target: '#inteligencia-mercado', tabIndex: 0, pillClass: '.radar-tab-pill', label: 'Radar: Prospecção' },
      { type: 'tab', target: '#inteligencia-mercado', tabIndex: 1, pillClass: '.radar-tab-pill', label: 'Radar: Desassistidas' },
      { type: 'tab', target: '#inteligencia-mercado', tabIndex: 2, pillClass: '.radar-tab-pill', label: 'Radar: Roteirização' },
      { type: 'tab', target: '#indicacoes', tabIndex: 0, pillClass: '.indica-tab-pill', label: 'Indicações: Link Próprio' },
      { type: 'tab', target: '#indicacoes', tabIndex: 1, pillClass: '.indica-tab-pill', label: 'Indicações: Comissão' },
      { type: 'tab', target: '#indicacoes', tabIndex: 2, pillClass: '.indica-tab-pill', label: 'Indicações: Notificação' },
      { type: 'scroll', target: '#fase-3-bloco', label: 'Fase 3: Telemetria NOC' },
      { type: 'tab', target: '#telemetria', tabIndex: 0, pillClass: '.noc-tab-pill', label: 'NOC: Zabbix & Grafana' },
      { type: 'tab', target: '#telemetria', tabIndex: 1, pillClass: '.noc-tab-pill', label: 'NOC: Alertas WhatsApp' },
      { type: 'tab', target: '#telemetria', tabIndex: 2, pillClass: '.noc-tab-pill', label: 'NOC: Portais Unificados' },
      { type: 'tab', target: '#area-cliente', tabIndex: 0, pillClass: '.cliente-tab-pill', label: 'Pós-Venda: Relatório' },
      { type: 'tab', target: '#area-cliente', tabIndex: 1, pillClass: '.cliente-tab-pill', label: 'Pós-Venda: Planos O&M' },
      { type: 'tab', target: '#area-cliente', tabIndex: 2, pillClass: '.cliente-tab-pill', label: 'Pós-Venda: Retenção' },
      { type: 'scroll', target: '#cronograma', label: 'Cronograma 16 Sem' },
      { type: 'scroll', target: '#entregas-requisitos', label: 'Entregas & Requisitos' },
      { type: 'scroll', target: '#investimento', label: 'Modelo de Parceria' },
      { type: 'scroll', target: '#proximos-passos', label: 'Próximos Passos' },
      { type: 'scroll', target: '#contato', label: 'Largada da Operação' }
    ];

    let currentStepIndex = -1;

    function scrollToElement(el) {
      if (!el) return;
      const yOffset = -70; // offset para cabeçalho
      const y = el.getBoundingClientRect().top + window.pageYOffset + yOffset;
      window.scrollTo({ top: y, behavior: 'smooth' });
    }

    function advanceToNextStep() {
      // Determinar próximo passo baseado na posição atual se for o primeiro clique ou usuário rolou livremente
      currentStepIndex++;
      if (currentStepIndex >= presentationSteps.length) {
        // Voltar ao topo suavemente se chegou ao fim
        currentStepIndex = -1;
        window.scrollTo({ top: 0, behavior: 'smooth' });
        if (floatingBtnLabel) floatingBtnLabel.textContent = 'Iniciar Apresentação';
        return;
      }

      const step = presentationSteps[currentStepIndex];
      const targetEl = document.querySelector(step.target);

      if (!targetEl) {
        advanceToNextStep();
        return;
      }

      // Rolar até o elemento
      scrollToElement(targetEl);

      // Se for um passo de aba, acionar o clique da aba correspondente
      if (step.type === 'tab') {
        const tabs = targetEl.querySelectorAll(step.pillClass);
        if (tabs && tabs[step.tabIndex]) {
          tabs[step.tabIndex].click();
        }
      }

      // Atualizar label do botão com o próximo alvo
      const nextStep = presentationSteps[currentStepIndex + 1];
      if (floatingBtnLabel) {
        if (nextStep) {
          floatingBtnLabel.textContent = 'Próximo: ' + nextStep.label;
        } else {
          floatingBtnLabel.textContent = 'Concluir Apresentação';
        }
      }
    }

    floatingBtn.addEventListener('click', (e) => {
      e.preventDefault();
      advanceToNextStep();
    });

    // Detectar scroll manual para sincronizar o índice mais próximo
    let scrollSyncTimeout;
    window.addEventListener('scroll', () => {
      clearTimeout(scrollSyncTimeout);
      scrollSyncTimeout = setTimeout(() => {
        const scrollPos = window.scrollY + 180;
        for (let i = presentationSteps.length - 1; i >= 0; i--) {
          const step = presentationSteps[i];
          const el = document.querySelector(step.target);
          if (el && el.offsetTop <= scrollPos) {
            // Se o usuário rolou além, atualiza suavemente o rótulo do próximo passo
            if (i > currentStepIndex) {
              currentStepIndex = i;
              const nextStep = presentationSteps[currentStepIndex + 1];
              if (floatingBtnLabel) {
                floatingBtnLabel.textContent = nextStep ? ('Próximo: ' + nextStep.label) : 'Concluir Apresentação';
              }
            }
            break;
          }
        }
      }, 150);
    }, { passive: true });
  }

});

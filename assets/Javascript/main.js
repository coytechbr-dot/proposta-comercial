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

      // Sincronizar mini demonstração do módulo, se existir
      if (config.demoModule) {
        const demoBox = document.querySelector(`.mini-demo-box[data-demo-module="${config.demoModule}"]`);
        if (demoBox) {
          const panels = demoBox.querySelectorAll('.mini-demo-panel');
          panels.forEach((p) => {
            p.classList.toggle('active', p.dataset.demoPanel === key);
          });
          const titleEl = demoBox.querySelector('[data-demo-title]');
          const hintEl = demoBox.querySelector('[data-demo-hint]');
          if (titleEl && item.demoTitle) titleEl.textContent = 'Demonstração · ' + item.demoTitle;
          if (hintEl && item.demoHint) hintEl.textContent = item.demoHint;
        }
      }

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
    demoModule: 'crm',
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
        img: 'assets/imagem/feat-01-kanban.jpg',
        demoTitle: 'Funil Kanban Solar',
        demoHint: 'Arraste o card ou clique na coluna'
      },
      gps: {
        pill: 'Check-in Auditado',
        title: 'Auditoria de visita em campo por geolocalização',
        desc: 'Validação obrigatória de presença física no telhado do cliente via GPS com trava de raio de distância, garantindo que o consultor realizou a vistoria técnica no local exato.',
        img: 'assets/imagem/card-bg-tempo-real.webp',
        demoTitle: 'Check-in GPS Obrigatório',
        demoHint: 'Valide a presença no local'
      },
      upload: {
        pill: 'Vistoria & Documentos',
        title: 'Upload instantâneo de faturas e fotos do telhado',
        desc: 'Captura fotográfica do padrão de entrada, disjuntores e área de telhado direto pelo celular, anexando automaticamente à conta de energia para dimensionamento pelo engenheiro.',
        img: 'assets/imagem/floating-widget-bi.webp',
        demoTitle: 'Upload de Faturas e Fotos',
        demoHint: 'Clique nos itens para anexar (0/3)'
      }
    }
  });

  // 2. Gerador de Propostas (Fase 1 · Módulo 03)
  initShowcaseTabs({
    demoModule: 'prop',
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
        img: 'assets/imagem/feat-04-pdf.jpg',
        demoTitle: 'PDF Oficial DCO',
        demoHint: 'Selecione o consumo para simular'
      },
      wpp: {
        pill: 'Disparo Instantâneo',
        title: 'Envio imediato no WhatsApp do cliente',
        desc: 'Assim que a proposta é gerada, uma mensagem personalizada com link direto e anexo em PDF de alta qualidade é disparada na conversa do WhatsApp do cliente.',
        img: 'assets/imagem/card-bg-tempo-real.webp',
        demoTitle: 'Disparo WhatsApp Instantâneo',
        demoHint: 'Envie a proposta em 1 clique'
      },
      margem: {
        pill: 'Precificação Inteligente',
        title: 'Cálculo automático de comissões e margem líquida',
        desc: 'Tabelas dinâmicas por faixa de kWp e tipo de estrutura (telhado cerâmico, fibrocimento, solo), com trava de margem mínima para proteger a rentabilidade da DCO.',
        img: 'assets/imagem/card-bg-produtividade.webp',
        demoTitle: 'Cálculo de Comissões e Margem',
        demoHint: 'Ajuste o desconto para testar a trava'
      }
    }
  });

  // 3. Inteligência de Mercado (Fase 2 · Módulo 01)
  initShowcaseTabs({
    demoModule: 'radar',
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
        img: 'assets/imagem/card-bg-tempo-real.webp',
        demoTitle: 'Prospecção de Telhados',
        demoHint: 'Clique em um imóvel para prospectar'
      },
      desassistidas: {
        pill: 'Usinas Desassistidas',
        title: 'Captação de clientes abandonados pelo integrador',
        desc: 'Mapeamento de sistemas solares já existentes na região cujas empresas instaladoras faliram ou não prestam suporte, abrindo porta de entrada imediata via O&M e ampliação.',
        img: 'assets/imagem/card-bg-retrabalho.webp',
        demoTitle: 'Usinas Desassistidas',
        demoHint: 'Clique para iniciar abordagem de O&M'
      },
      rotas: {
        pill: 'Roteirização Inteligente',
        title: 'Roteirização de visitas em campo por bairro',
        desc: 'Agrupamento inteligente de clientes potenciais e agendamentos no mesmo condomínio ou setor, otimizando o deslocamento do time comercial e dobrando visitas diárias.',
        img: 'assets/imagem/card-bg-tempo.webp',
        demoTitle: 'Roteirização de Visitas',
        demoHint: 'Otimize o trajeto do consultor'
      }
    }
  });

  // 4. Canal de Indicações (Fase 2 · Módulo 04)
  initShowcaseTabs({
    demoModule: 'indica',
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
        img: 'assets/imagem/feat-10-link.jpg',
        demoTitle: 'Link Próprio do Indicador',
        demoHint: 'Teste o link do parceiro'
      },
      comissao: {
        pill: 'Bonificação Transparente',
        title: 'Rastreamento em tempo real do status da indicação',
        desc: 'O indicador acompanha pelo próprio smartphone quando o lead fez visita, quando a proposta foi assinada e o dia exato do pagamento de sua bonificação.',
        img: 'assets/imagem/card-bg-produtividade.webp',
        demoTitle: 'Comissão Automatizada',
        demoHint: 'Escolha o porte da usina fechada'
      },
      notif: {
        pill: 'Automação WhatsApp',
        title: 'Avisos automáticos a cada avanço no funil',
        desc: 'Régua de mensagens automáticas que avisa o parceiro no WhatsApp: "Sua indicação acabou de assinar o contrato! Bônus programado com sucesso."',
        img: 'assets/imagem/card-bg-tempo-real.webp',
        demoTitle: 'Notificação WhatsApp',
        demoHint: 'Clique na etapa para ver o aviso'
      }
    }
  });

  // 5. Telemetria Zabbix + Grafana (Fase 3 · Módulo 05)
  initShowcaseTabs({
    demoModule: 'noc',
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
        img: 'assets/imagem/card-bg-produtividade.webp',
        demoTitle: 'Zabbix & Grafana Unificados',
        demoHint: 'Telemetria ao vivo das usinas'
      },
      alertas: {
        pill: 'Alertas Proativos',
        title: 'Notificação imediata no WhatsApp da equipe técnica',
        desc: 'Sem necessidade de ficar olhando telas: parou de gerar ou houve subgeração anormal na usina, o sistema dispara aviso direto com marca, modelo e endereço da usina.',
        img: 'assets/imagem/card-bg-tempo-real.webp',
        demoTitle: 'Alertas Proativos no WhatsApp',
        demoHint: 'Acione a equipe em 1 clique'
      },
      unificado: {
        pill: 'Central Multimarcas',
        title: 'Fim dos logins em dezenas de portais de fabricantes',
        desc: 'Deye, Growatt, Solis, Sungrow, Huawei, GoodWe centralizados em um único banco de dados, com histórico de geração, temperatura e alertas unificados.',
        img: 'assets/imagem/card-bg-retrabalho.webp',
        demoTitle: 'Zero Consulta Manual em Portais',
        demoHint: 'Filtre por fabricante no painel único'
      }
    }
  });

  // 6. Área do Cliente & Recorrência (Fase 3 · Módulo 06)
  initShowcaseTabs({
    demoModule: 'cliente',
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
        img: 'assets/imagem/card-bg-tempo.webp',
        demoTitle: 'Relatório Mensal WhatsApp',
        demoHint: 'Alterne o mês para ver o resumo'
      },
      planos: {
        pill: 'Planos O&M',
        title: 'Receita recorrente com assinaturas de manutenção',
        desc: 'Contratos mensais/trimestrais para limpeza de módulos, reaperto de conexões e checagem termográfica com agendamento automático pelo portal do cliente.',
        img: 'assets/imagem/card-bg-produtividade.webp',
        demoTitle: 'Planos de O&M Solar',
        demoHint: 'Simule o agendamento preventivo'
      },
      retencao: {
        pill: 'Retenção & Expansão',
        title: 'Canal de expansão e upgrades de baterias',
        desc: 'Quando o consumo do cliente aumenta ou a tarifa sobe, o sistema sugere proativamente ampliação do sistema solar ou inclusão de bancos de baterias.',
        img: 'assets/imagem/floating-widget-bi.webp',
        demoTitle: 'Retenção de Longo Prazo',
        demoHint: 'Escolha o tipo de upgrade'
      }
    }
  });

  // ==============================================================
  // INTERATIVIDADE MINIMALISTA DAS 18 DEMONSTRAÇÕES (6 MÓDULOS)
  // ==============================================================
  function initAllMiniDemos() {
    // 1.1 CRM · Funil Kanban Solar (Drag & Drop + Touch + Clique na coluna)
    const kanbanBoard = document.getElementById('mini-kanban-board');
    const leadCard = document.getElementById('mk-lead-card');
    const leadStatus = document.getElementById('mk-lead-status');
    if (kanbanBoard && leadCard && leadStatus) {
      const cols = Array.from(kanbanBoard.querySelectorAll('.mk-col'));
      const stageMeta = [
        { label: 'Atendimento comercial', cls: 's-blue' },
        { label: 'Visita agendada', cls: 's-purple' },
        { label: 'Proposta enviada', cls: 's-amber' },
        { label: 'Contrato assinado', cls: 's-green' }
      ];

      function moveLead(targetIdx) {
        if (targetIdx < 0 || targetIdx >= cols.length) return;
        cols.forEach((col, i) => {
          const dz = col.querySelector('.mk-dropzone');
          const countEl = col.querySelector('.mk-col-count');
          const emptySlot = col.querySelector('.mk-empty-slot');
          col.classList.remove('is-over');
          if (i === targetIdx) {
            col.classList.add('has-card');
            if (countEl) countEl.textContent = '1';
            if (emptySlot) emptySlot.style.display = 'none';
            if (dz && !dz.contains(leadCard)) dz.appendChild(leadCard);
          } else {
            col.classList.remove('has-card');
            if (countEl) countEl.textContent = '0';
            if (emptySlot) {
              emptySlot.style.display = 'flex';
            } else if (dz) {
              const slot = document.createElement('div');
              slot.className = 'mk-empty-slot';
              slot.textContent = 'Soltar aqui';
              dz.appendChild(slot);
            }
          }
        });
        const info = stageMeta[targetIdx];
        leadStatus.textContent = info.label;
        leadStatus.className = 'md-status ' + info.cls;
      }

      leadCard.addEventListener('dragstart', (e) => {
        e.dataTransfer.setData('text/plain', 'mk-lead-card');
        e.dataTransfer.effectAllowed = 'move';
        setTimeout(() => leadCard.classList.add('is-dragging'), 0);
      });

      leadCard.addEventListener('dragend', () => {
        leadCard.classList.remove('is-dragging');
        cols.forEach((c) => c.classList.remove('is-over'));
      });

      cols.forEach((col, idx) => {
        const dz = col.querySelector('.mk-dropzone');
        if (!dz) return;
        dz.addEventListener('dragover', (e) => {
          e.preventDefault();
          col.classList.add('is-over');
        });
        dz.addEventListener('dragleave', (e) => {
          if (!col.contains(e.relatedTarget)) col.classList.remove('is-over');
        });
        dz.addEventListener('drop', (e) => {
          e.preventDefault();
          moveLead(idx);
        });
        // Clique simples na coluna vazia também move o card
        dz.addEventListener('click', (e) => {
          if (!e.target.closest('.mk-card')) moveLead(idx);
        });
      });

      // Touch drag para celular
      let touchActive = false;
      leadCard.addEventListener('touchstart', () => {
        touchActive = true;
        leadCard.classList.add('is-dragging');
      }, { passive: true });

      leadCard.addEventListener('touchmove', (e) => {
        if (!touchActive) return;
        const t = e.touches[0];
        const el = document.elementFromPoint(t.clientX, t.clientY);
        cols.forEach((c) => c.classList.toggle('is-over', Boolean(el && c.contains(el))));
      }, { passive: true });

      leadCard.addEventListener('touchend', (e) => {
        if (!touchActive) return;
        touchActive = false;
        leadCard.classList.remove('is-dragging');
        const t = e.changedTouches[0];
        const el = document.elementFromPoint(t.clientX, t.clientY);
        cols.forEach((c, idx) => {
          c.classList.remove('is-over');
          if (el && c.contains(el)) moveLead(idx);
        });
      });
    }

    // 1.2 CRM · Check-in GPS
    const gpsBtn = document.getElementById('demo-gps-btn');
    const gpsStatus = document.getElementById('demo-gps-status');
    const gpsCard = document.getElementById('demo-gps-card');
    if (gpsBtn && gpsStatus) {
      let gpsOk = false;
      gpsBtn.addEventListener('click', () => {
        gpsOk = !gpsOk;
        gpsStatus.textContent = gpsOk ? 'Check-in validado · 12m' : 'Aguardando check-in';
        gpsStatus.className = 'md-status ' + (gpsOk ? 's-green' : 's-amber');
        gpsBtn.textContent = gpsOk ? '✓ Validado' : 'Validar GPS';
        gpsBtn.classList.toggle('is-ok', gpsOk);
        if (gpsCard) gpsCard.classList.toggle('is-ok', gpsOk);
      });
    }

    // 1.3 CRM · Upload de Faturas e Fotos
    const uploadItems = Array.from(document.querySelectorAll('[data-upload-item]'));
    const crmHint = document.querySelector('.mini-demo-box[data-demo-module="crm"] [data-demo-hint]');
    if (uploadItems.length) {
      uploadItems.forEach((item) => {
        item.addEventListener('click', () => {
          const done = item.classList.toggle('is-ok');
          const st = item.querySelector('.md-status');
          if (st) {
            st.textContent = done ? 'Enviado' : 'Anexar';
            st.className = 'md-status' + (done ? ' s-green' : '');
          }
          const totalDone = uploadItems.filter((el) => el.classList.contains('is-ok')).length;
          if (crmHint) crmHint.textContent = totalDone === 3 ? '3/3 arquivos enviados' : `Clique nos itens para anexar (${totalDone}/3)`;
        });
      });
    }

    // 2.1 Propostas · PDF Oficial
    const pdfBtns = Array.from(document.querySelectorAll('[data-pdf-kwh]'));
    const pdfKwp = document.getElementById('demo-pdf-kwp');
    const pdfEcon = document.getElementById('demo-pdf-econ');
    const pdfPayback = document.getElementById('demo-pdf-payback');
    const pdfGenBtn = document.getElementById('demo-pdf-btn');
    const pdfData = {
      '600': { kwp: '6,2 kWp', econ: 'R$ 540/mês', payback: '3,7 anos' },
      '1000': { kwp: '10,4 kWp', econ: 'R$ 890/mês', payback: '3,4 anos' },
      '1500': { kwp: '15,6 kWp', econ: 'R$ 1.340/mês', payback: '3,1 anos' }
    };
    pdfBtns.forEach((b) => {
      b.addEventListener('click', () => {
        pdfBtns.forEach((x) => x.classList.remove('active'));
        b.classList.add('active');
        const d = pdfData[b.dataset.pdfKwh];
        if (d && pdfKwp && pdfEcon && pdfPayback) {
          pdfKwp.textContent = d.kwp;
          pdfEcon.textContent = d.econ;
          pdfPayback.textContent = d.payback;
        }
        if (pdfGenBtn) {
          pdfGenBtn.textContent = 'Gerar PDF';
          pdfGenBtn.classList.remove('is-ok');
        }
      });
    });
    if (pdfGenBtn) {
      pdfGenBtn.addEventListener('click', () => {
        const ready = pdfGenBtn.classList.toggle('is-ok');
        pdfGenBtn.textContent = ready ? '✓ PDF pronto (4s)' : 'Gerar PDF';
      });
    }

    // 2.2 Propostas · Disparo WhatsApp
    const wppBtn = document.getElementById('demo-wpp-btn');
    const wppStatus = document.getElementById('demo-wpp-status');
    if (wppBtn && wppStatus) {
      let sent = false;
      wppBtn.addEventListener('click', () => {
        sent = !sent;
        wppBtn.textContent = sent ? '✓ Enviado' : 'Enviar WhatsApp';
        wppBtn.classList.toggle('is-ok', sent);
        wppStatus.textContent = sent ? 'Enviado e visualizado' : 'Pronto para envio';
        wppStatus.className = 'md-status ' + (sent ? 's-green' : 's-blue');
      });
    }

    // 2.3 Propostas · Margem e Comissão
    const descSlider = document.getElementById('demo-desc-slider');
    const descVal = document.getElementById('demo-desc-val');
    const margemVal = document.getElementById('demo-margem-val');
    const comissaoVal = document.getElementById('demo-comissao-val');
    const margemStatus = document.getElementById('demo-margem-status');
    if (descSlider && descVal && margemVal && comissaoVal && margemStatus) {
      descSlider.addEventListener('input', () => {
        const d = Number(descSlider.value);
        const margem = 28 - d;
        const comissao = Math.round(48900 * (1 - d / 100) * 0.041);
        descVal.textContent = d + '%';
        margemVal.textContent = margem + '%';
        comissaoVal.textContent = 'R$ ' + comissao.toLocaleString('pt-BR');
        if (d <= 6) {
          margemStatus.textContent = 'Margem aprovada';
          margemStatus.className = 'md-status s-green';
        } else {
          margemStatus.textContent = 'Trava de margem';
          margemStatus.className = 'md-status s-amber';
        }
      });
    }

    // 3.1 Radar · Prospecção de Telhados
    document.querySelectorAll('[data-radar-lead]').forEach((card) => {
      card.addEventListener('click', () => {
        const ok = card.classList.toggle('is-ok');
        const st = card.querySelector('.md-status');
        if (st) {
          st.textContent = ok ? 'No CRM' : 'Prospectar';
          st.className = 'md-status ' + (ok ? 's-green' : 's-blue');
        }
      });
    });

    // 3.2 Radar · Usinas Desassistidas
    document.querySelectorAll('[data-orphan-item]').forEach((card) => {
      card.addEventListener('click', () => {
        const ok = card.classList.toggle('is-ok');
        const st = card.querySelector('.md-status');
        if (st) {
          st.textContent = ok ? 'Em contato' : 'Abordar';
          st.className = 'md-status ' + (ok ? 's-green' : 's-amber');
        }
      });
    });

    // 3.3 Radar · Roteirização
    const routeBtn = document.getElementById('demo-route-btn');
    const routeKm = document.getElementById('demo-route-km');
    if (routeBtn && routeKm) {
      let opt = false;
      routeBtn.addEventListener('click', () => {
        opt = !opt;
        routeBtn.textContent = opt ? '✓ Rota otimizada' : 'Otimizar Rota';
        routeBtn.classList.toggle('is-ok', opt);
        routeKm.textContent = opt ? '14 km (-66%)' : '42 km';
        routeKm.className = 'md-status' + (opt ? ' s-green' : '');
      });
    }

    // 4.1 Indicações · Link Próprio
    const copyBtn = document.getElementById('demo-copy-btn');
    const linkCount = document.getElementById('demo-link-count');
    if (copyBtn && linkCount) {
      let count = 3;
      copyBtn.addEventListener('click', () => {
        count += 1;
        copyBtn.textContent = '✓ Link copiado';
        copyBtn.classList.add('is-ok');
        linkCount.textContent = count + ' indicações';
        setTimeout(() => {
          copyBtn.textContent = 'Copiar link';
          copyBtn.classList.remove('is-ok');
        }, 1600);
      });
    }

    // 4.2 Indicações · Comissão
    const indicaKwpBtns = Array.from(document.querySelectorAll('[data-indica-kwp]'));
    const indicaBonus = document.getElementById('demo-indica-bonus');
    const bonusMap = { '8': 'R$ 400', '15': 'R$ 750', '30': 'R$ 1.500' };
    indicaKwpBtns.forEach((b) => {
      b.addEventListener('click', () => {
        indicaKwpBtns.forEach((x) => x.classList.remove('active'));
        b.classList.add('active');
        if (indicaBonus) indicaBonus.textContent = bonusMap[b.dataset.indicaKwp] || 'R$ 750';
      });
    });

    // 4.3 Indicações · Notificação WhatsApp
    const notifBtns = Array.from(document.querySelectorAll('[data-notif-step]'));
    const notifMsg = document.getElementById('demo-notif-msg');
    const notifMsgs = {
      visita: 'Olá Carlos! Sua indicação (Roberto Mendes) acabou de realizar a visita técnica.',
      proposta: 'Olá Carlos! Enviamos a proposta oficial de 14,2 kWp para sua indicação Roberto Mendes.',
      fechado: 'Parabéns Carlos! Roberto Mendes assinou o contrato. Seu bônus de R$ 750 foi programado.'
    };
    notifBtns.forEach((b) => {
      b.addEventListener('click', () => {
        notifBtns.forEach((x) => x.classList.remove('active'));
        b.classList.add('active');
        if (notifMsg) notifMsg.textContent = notifMsgs[b.dataset.notifStep] || '';
      });
    });

    // 5.1 NOC · Zabbix & Grafana
    const nocToggle = document.getElementById('demo-noc-toggle');
    const nocPlant = document.getElementById('demo-noc-plant');
    const nocPct = document.getElementById('demo-noc-pct');
    const nocBar = document.getElementById('demo-noc-bar');
    const nocMsg = document.getElementById('demo-noc-msg');
    if (nocToggle && nocPlant && nocPct && nocBar && nocMsg) {
      let drop = false;
      nocToggle.addEventListener('click', () => {
        drop = !drop;
        nocPlant.classList.toggle('is-warn', drop);
        nocPct.textContent = drop ? '38%' : '95%';
        nocPct.className = 'md-status ' + (drop ? 's-amber' : 's-green');
        nocBar.style.width = drop ? '38%' : '95%';
        nocBar.className = 'md-bar-fill ' + (drop ? 'f-amber' : 'f-green');
        nocMsg.textContent = drop ? 'Subgeração detectada na Usina Sul. Alerta disparado.' : 'Todas as usinas operando normalmente.';
        nocToggle.textContent = drop ? 'Normalizar' : 'Simular queda';
      });
    }

    // 5.2 NOC · Alertas WhatsApp
    const alertaBtn = document.getElementById('demo-alerta-btn');
    const alertaStatus = document.getElementById('demo-alerta-status');
    const alertaCard = document.getElementById('demo-alerta-card');
    if (alertaBtn && alertaStatus) {
      let notified = false;
      alertaBtn.addEventListener('click', () => {
        notified = !notified;
        alertaBtn.textContent = notified ? '✓ Notificado' : 'Notificar técnico';
        alertaBtn.classList.toggle('is-ok', notified);
        alertaStatus.textContent = notified ? 'Equipe acionada' : 'Alerta ativo';
        alertaStatus.className = 'md-status ' + (notified ? 's-green' : 's-red');
        if (alertaCard) alertaCard.classList.toggle('is-ok', notified);
      });
    }

    // 5.3 NOC · Marcas Unificadas
    const brandBtns = Array.from(document.querySelectorAll('[data-brand]'));
    const brandStatus = document.getElementById('demo-brand-status');
    const brandTexts = {
      all: '142 usinas online · 1 painel',
      deye: '48 inversores Deye online',
      growatt: '39 inversores Growatt online',
      huawei: '31 inversores Huawei online',
      solis: '24 inversores Solis online'
    };
    brandBtns.forEach((b) => {
      b.addEventListener('click', () => {
        brandBtns.forEach((x) => x.classList.remove('active'));
        b.classList.add('active');
        if (brandStatus) brandStatus.textContent = brandTexts[b.dataset.brand] || '';
      });
    });

    // 6.1 Cliente · Relatório Mensal
    const repBtns = Array.from(document.querySelectorAll('[data-rep-month]'));
    const repEcon = document.getElementById('demo-rep-econ');
    const repKwh = document.getElementById('demo-rep-kwh');
    const repCo2 = document.getElementById('demo-rep-co2');
    const repData = {
      out: { econ: 'R$ 1.090', kwh: '1.310 kWh', co2: '104 kg' },
      nov: { econ: 'R$ 1.180', kwh: '1.410 kWh', co2: '112 kg' },
      dez: { econ: 'R$ 1.290', kwh: '1.540 kWh', co2: '123 kg' }
    };
    repBtns.forEach((b) => {
      b.addEventListener('click', () => {
        repBtns.forEach((x) => x.classList.remove('active'));
        b.classList.add('active');
        const d = repData[b.dataset.repMonth];
        if (d && repEcon && repKwh && repCo2) {
          repEcon.textContent = d.econ;
          repKwh.textContent = d.kwh;
          repCo2.textContent = d.co2;
        }
      });
    });

    // 6.2 Cliente · Planos O&M
    const omBtn = document.getElementById('demo-om-btn');
    if (omBtn) {
      let booked = false;
      omBtn.addEventListener('click', () => {
        booked = !booked;
        omBtn.textContent = booked ? '✓ Limpeza agendada' : 'Agendar visita';
        omBtn.classList.toggle('is-ok', booked);
      });
    }

    // 6.3 Cliente · Retenção / Upgrade
    const upBtns = Array.from(document.querySelectorAll('[data-upgrade]'));
    const upDetail = document.getElementById('demo-up-detail');
    const upStatus = document.getElementById('demo-up-status');
    upBtns.forEach((b) => {
      b.addEventListener('click', () => {
        upBtns.forEach((x) => x.classList.remove('active'));
        b.classList.add('active');
        const isBat = b.dataset.upgrade === 'bateria';
        if (upDetail) {
          upDetail.textContent = isBat
            ? 'Sugestão: banco de baterias 10 kWh (backup contra quedas)'
            : 'Sugestão: adicionar +4 módulos (+2,2 kWp)';
        }
        if (upStatus) upStatus.textContent = isBat ? 'Orçamento bateria pronto' : 'Upgrade pronto';
      });
    });
  }

  initAllMiniDemos();

  // ==============================================================
  // CONTROLADOR SEQUENCIAL DA APRESENTAÇÃO EXECUTIVA (BOTÃO PRÓXIMO)
  // ==============================================================
  const floatingBtn = document.getElementById('next-step-floating-btn');
  const floatingBtnLabel = document.getElementById('floating-btn-label');

  if (floatingBtn) {
    // Sequência obrigatória e completa de apresentação:
    // Passa por todas as seções e OBRIGATORIAMENTE por todas as 3 abas de cada um dos 6 módulos!
    const steps = [
      // 1. Abertura e Objetivos
      { type: 'scroll', target: '#objetivos', label: 'Objetivos Levantados' },
      
      // 2. Impacto e Metas
      { type: 'scroll', target: '#impacto-operacao', label: 'Eficiência & Metas' },
      
      // 3. Apresentação dos 6 Módulos
      { type: 'scroll', target: '#modulos', label: 'Escopo dos 6 Módulos' },

      // --- FASE 1: MOTOR COMERCIAL ---
      { type: 'scroll', target: '#fase-1-bloco', label: 'Abertura Fase 1' },
      
      // Módulo 02: CRM Solar de Campo (3 opções)
      { type: 'tab', target: '#crm-campo', pillClass: '.crm-tab-pill', index: 0, label: 'CRM: 1. Funil Kanban' },
      { type: 'tab', target: '#crm-campo', pillClass: '.crm-tab-pill', index: 1, label: 'CRM: 2. Check-in GPS' },
      { type: 'tab', target: '#crm-campo', pillClass: '.crm-tab-pill', index: 2, label: 'CRM: 3. Upload de Fotos' },

      // Módulo 03: Gerador de Propostas & BI (3 opções)
      { type: 'tab', target: '#propostas-bi', pillClass: '.prop-tab-pill', index: 0, label: 'Propostas: 1. PDF Oficial' },
      { type: 'tab', target: '#propostas-bi', pillClass: '.prop-tab-pill', index: 1, label: 'Propostas: 2. WhatsApp' },
      { type: 'tab', target: '#propostas-bi', pillClass: '.prop-tab-pill', index: 2, label: 'Propostas: 3. Margens & Bônus' },

      // --- FASE 2: CAPTAÇÃO ATIVA & INDICAÇÕES ---
      { type: 'scroll', target: '#fase-2-bloco', label: 'Abertura Fase 2' },

      // Módulo 01: Radar de Telhados (3 opções)
      { type: 'tab', target: '#inteligencia-mercado', pillClass: '.radar-tab-pill', index: 0, label: 'Radar: 1. Prospecção Telhados' },
      { type: 'tab', target: '#inteligencia-mercado', pillClass: '.radar-tab-pill', index: 1, label: 'Radar: 2. Usinas Sem Suporte' },
      { type: 'tab', target: '#inteligencia-mercado', pillClass: '.radar-tab-pill', index: 2, label: 'Radar: 3. Roteiro de Visitas' },

      // Módulo 04: Canal de Indicações (3 opções)
      { type: 'tab', target: '#indicacoes', pillClass: '.indica-tab-pill', index: 0, label: 'Indicações: 1. Link Próprio' },
      { type: 'tab', target: '#indicacoes', pillClass: '.indica-tab-pill', index: 1, label: 'Indicações: 2. Comissão por kWp' },
      { type: 'tab', target: '#indicacoes', pillClass: '.indica-tab-pill', index: 2, label: 'Indicações: 3. Avisos WhatsApp' },

      // --- FASE 3: TELEMETRIA NOC & PÓS-VENDA ---
      { type: 'scroll', target: '#fase-3-bloco', label: 'Abertura Fase 3' },

      // Módulo 05: Telemetria Zabbix + Grafana (3 opções)
      { type: 'tab', target: '#telemetria', pillClass: '.noc-tab-pill', index: 0, label: 'NOC: 1. Zabbix & Grafana' },
      { type: 'tab', target: '#telemetria', pillClass: '.noc-tab-pill', index: 1, label: 'NOC: 2. Alertas no WhatsApp' },
      { type: 'tab', target: '#telemetria', pillClass: '.noc-tab-pill', index: 2, label: 'NOC: 3. Portais Unificados' },

      // Módulo 06: Área do Cliente & Recorrência (3 opções)
      { type: 'tab', target: '#area-cliente', pillClass: '.cliente-tab-pill', index: 0, label: 'Pós-Venda: 1. Relatório Mensal' },
      { type: 'tab', target: '#area-cliente', pillClass: '.cliente-tab-pill', index: 1, label: 'Pós-Venda: 2. Planos de O&M' },
      { type: 'tab', target: '#area-cliente', pillClass: '.cliente-tab-pill', index: 2, label: 'Pós-Venda: 3. Expansão & Baterias' },

      // 4. Fechamento da Proposta
      { type: 'scroll', target: '#cronograma', label: 'Cronograma 16 Semanas' },
      { type: 'scroll', target: '#entregas-requisitos', label: 'Entregas & Requisitos' },
      { type: 'scroll', target: '#investimento', label: 'Modelo de Parceria R$ 0' },
      { type: 'scroll', target: '#proximos-passos', label: 'Próximos Passos' },
      { type: 'scroll', target: '#contato', label: 'Largada da Operação' }
    ];

    let currentStep = -1;

    function executeStep(stepIdx) {
      if (stepIdx < 0) stepIdx = 0;
      if (stepIdx >= steps.length) {
        // Fim da apresentação: rolar suavemente ao topo para recomeçar
        currentStep = -1;
        window.scrollTo({ top: 0, behavior: 'smooth' });
        if (floatingBtnLabel) floatingBtnLabel.textContent = 'Iniciar Apresentação';
        return;
      }

      currentStep = stepIdx;
      const step = steps[currentStep];
      const targetEl = document.querySelector(step.target);

      if (!targetEl) {
        console.warn('Target not found for step:', step);
        executeStep(stepIdx + 1);
        return;
      }

      // 1. Rolar para o elemento
      const rect = targetEl.getBoundingClientRect();
      const isVisible = rect.top >= 40 && rect.bottom <= (window.innerHeight || document.documentElement.clientHeight);
      
      // Se não estiver bem visível na viewport ou for mudança de seção, faz a rolagem
      if (!isVisible || step.type === 'scroll' || step.index === 0) {
        const yOffset = -80; // folga para cabeçalho
        const y = targetEl.getBoundingClientRect().top + window.pageYOffset + yOffset;
        window.scrollTo({ top: y, behavior: 'smooth' });
      }

      // 2. Se for passo de aba, clica exatamente na aba
      if (step.type === 'tab') {
        const pills = targetEl.querySelectorAll(step.pillClass);
        if (pills && pills[step.index]) {
          pills[step.index].click();
        }
      }

      // 3. Atualizar o rótulo do botão mostrando o que virá no PRÓXIMO clique
      const nextStepIdx = currentStep + 1;
      if (floatingBtnLabel) {
        if (nextStepIdx < steps.length) {
          floatingBtnLabel.textContent = 'Próximo: ' + steps[nextStepIdx].label;
        } else {
          floatingBtnLabel.textContent = 'Concluir Apresentação ✓';
        }
      }
    }

    // Clique no botão flutuante avança rigorosamente 1 passo por clique
    floatingBtn.addEventListener('click', (e) => {
      e.preventDefault();
      executeStep(currentStep + 1);
    });

    // Label inicial
    if (floatingBtnLabel && steps[0]) {
      floatingBtnLabel.textContent = 'Próximo: ' + steps[0].label;
    }
  }

});

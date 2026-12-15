import {
  CONTACT_PHONE,
  DISCIPLINES,
  DOCUMENT_TYPE_LABELS,
  INJURY_SCENARIOS,
  MAX_APPLICANTS,
  MIN_APPLICANTS,
  OFFICIAL_COVERAGES,
  POSTER_IMAGE_SRC,
  buildBagWhatsAppUrl,
  buildEnrollmentWhatsAppText,
  buildEnrollmentWhatsAppUrl,
  calculateBagSummary,
  calculatePremium,
  calculateScenarioImpact,
  formatFileSize,
  formatUsd,
  normalizeApplicantsCount,
  validateDocumentFile,
  validateEnrollmentForm,
} from './policyData.js';
import {
  canShareFileNatively,
  convertImageFileToPngBlob,
  dispatchWhatsAppWithDocument,
  writePngBlobToClipboard,
} from './whatsappDispatch.js';
import { initHeroCanvas } from './heroCanvas.js';
import { initSpecsCanvas } from './specsCanvas.js';

const POSTER_HIGHLIGHTS = [
  {
    id: 'gma',
    label: 'GMA $5.000',
    note: 'Cobertura de hasta $5.000,00 en Gastos Médicos por Accidentes para emergencias, estudios e intervenciones.',
  },
  {
    id: 'domicilio',
    label: 'Ambulancia',
    note: 'Atención médica domiciliaria y traslado en ambulancia incluidos dentro de tu póliza sin costos ocultos.',
  },
  {
    id: 'prima',
    label: 'Prima $127',
    note: 'Prima anual individual de $127,00 como beneficio exclusivo para todos los socios del CIVG.',
  },
];

function createEl(tag, className, text) {
  const el = document.createElement(tag);
  if (className) el.className = className;
  if (text !== undefined) el.textContent = text;
  return el;
}

document.addEventListener('DOMContentLoaded', () => {
  const state = {
    theme: 'light',
    activeSlide: 0,
    activeHighlight: 0,
    scenarioIdx: 0,
    splitPct: 62,
    discipline: 'futbol',
    applicantsCount: 1,
    applicantsDraft: '1',
    docType: 'ci',
    docPreviewUrl: null,
    capturedDoc: {
      file: null,
      pngBlob: null,
      meta: null,
    },
    docSelectionSeq: 0,
    copiedManual: false,
    submittedInfo: null,
    bag: [],
    drawerOpen: false,
    confirmed: false,
    confirmTimer: null,
  };

  // Canvases
  initHeroCanvas(document.getElementById('hero-gl-canvas'));
  initSpecsCanvas(document.getElementById('specs-gl-canvas'));

  // Theme toggle
  const themeToggleBtn = document.getElementById('theme-toggle');
  const syncTheme = () => {
    document.documentElement.setAttribute('data-theme', state.theme);
    if (themeToggleBtn) {
      themeToggleBtn.setAttribute(
        'aria-label',
        state.theme === 'light' ? 'Cambiar a tema oscuro' : 'Cambiar a tema claro'
      );
    }
  };
  themeToggleBtn?.addEventListener('click', () => {
    state.theme = state.theme === 'light' ? 'dark' : 'light';
    syncTheme();
  });
  syncTheme();

  // Hero sports background slideshow + tabs
  const slideEls = Array.from(document.querySelectorAll('.hero-bg-slide'));
  const slideTabEls = Array.from(document.querySelectorAll('.hero-bg-tab'));
  const renderHeroSlide = (idx) => {
    state.activeSlide = idx;
    slideEls.forEach((el, i) => el.classList.toggle('is-active', i === idx));
    slideTabEls.forEach((btn, i) => {
      const active = i === idx;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', String(active));
    });
  };
  slideTabEls.forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.slideIndex ?? '0');
      renderHeroSlide(idx);
    });
  });

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const isAutomated = navigator.webdriver === true;

  if (!prefersReduced && slideEls.length > 1) {
    window.setInterval(() => {
      renderHeroSlide((state.activeSlide + 1) % slideEls.length);
    }, 4500);
  }

  // Hero 3D poster tilt (vanilla requestAnimationFrame)
  const heroStage = document.getElementById('hero-stage');
  const tiltWrap = document.getElementById('poster-tilt-wrap');
  if (heroStage && tiltWrap && !prefersReduced && !isAutomated) {
    let targetRotX = 0;
    let targetRotY = 0;
    let curRotX = 0;
    let curRotY = 0;
    let tiltRaf = 0;

    const animateTilt = () => {
      curRotX += (targetRotX - curRotX) * 0.1;
      curRotY += (targetRotY - curRotY) * 0.1;
      tiltWrap.style.transform = `rotateX(${curRotX.toFixed(2)}deg) rotateY(${curRotY.toFixed(2)}deg)`;
      if (Math.abs(targetRotX - curRotX) > 0.01 || Math.abs(targetRotY - curRotY) > 0.01) {
        tiltRaf = window.requestAnimationFrame(animateTilt);
      } else {
        tiltRaf = 0;
      }
    };

    const scheduleTilt = () => {
      if (!tiltRaf) {
        tiltRaf = window.requestAnimationFrame(animateTilt);
      }
    };

    heroStage.addEventListener('pointermove', (e) => {
      const rect = heroStage.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
      const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
      targetRotY = nx * 8;
      targetRotX = -ny * 6;
      scheduleTilt();
    });

    heroStage.addEventListener('pointerleave', () => {
      targetRotX = 0;
      targetRotY = 0;
      scheduleTilt();
    });
  }

  // Hero poster caption tabs
  const posterTabs = Array.from(document.querySelectorAll('.poster-tab'));
  const posterNote = document.getElementById('poster-note');
  const renderPosterHighlight = (idx) => {
    state.activeHighlight = idx;
    posterTabs.forEach((btn, i) => {
      const active = i === idx;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-selected', String(active));
    });
    if (posterNote && POSTER_HIGHLIGHTS[idx]) {
      posterNote.textContent = POSTER_HIGHLIGHTS[idx].note;
    }
  };
  posterTabs.forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.highlightIndex ?? '0');
      renderPosterHighlight(idx);
    });
  });

  // Section 2: Official Coverages Table & Injury Comparison Slider
  const officialCoverageRows = document.getElementById('official-coverage-rows');
  if (officialCoverageRows) {
    OFFICIAL_COVERAGES.forEach((cov) => {
      const row = createEl('div', 'coverage-row');
      const left = createEl('div');
      left.appendChild(createEl('div', 'coverage-row-name', cov.label));
      left.appendChild(createEl('div', 'coverage-row-detail', cov.detail));
      row.appendChild(left);
      row.appendChild(createEl('div', 'coverage-row-val tabular-nums', cov.valueDisplay));
      officialCoverageRows.appendChild(row);
    });
  }

  const scenarioTabsEl = document.getElementById('scenario-tabs');
  const uninsuredRowsEl = document.getElementById('uninsured-invoice-rows');
  const insuredRowsEl = document.getElementById('insured-invoice-rows');
  const uninsuredTotalLabelEl = document.getElementById('uninsured-total-label');
  const uninsuredTotalValEl = document.getElementById('uninsured-total-val');
  const insuredTotalValEl = document.getElementById('insured-total-val');
  const simSavingsValEl = document.getElementById('sim-savings-val');
  const comparisonWrap = document.getElementById('comparison-wrap');
  const comparisonInsured = document.getElementById('comparison-insured');
  const comparisonHandle = document.getElementById('comparison-handle');
  const segBtnInsured = document.getElementById('seg-btn-insured');
  const segBtnUninsured = document.getElementById('seg-btn-uninsured');

  const renderScenarioTabs = () => {
    if (!scenarioTabsEl) return;
    scenarioTabsEl.textContent = '';
    INJURY_SCENARIOS.forEach((item, idx) => {
      const active = state.scenarioIdx === idx;
      const btn = createEl('button', `scenario-btn${active ? ' is-active' : ''}`, item.title);
      btn.type = 'button';
      btn.setAttribute('role', 'tab');
      btn.setAttribute('aria-selected', String(active));
      btn.addEventListener('click', () => {
        state.scenarioIdx = idx;
        renderScenarioTabs();
        renderScenarioComparison();
      });
      scenarioTabsEl.appendChild(btn);
    });
  };

  const renderScenarioComparison = () => {
    const scenario = INJURY_SCENARIOS[state.scenarioIdx];
    const impact = calculateScenarioImpact(scenario);

    if (uninsuredRowsEl) {
      uninsuredRowsEl.textContent = '';
      scenario.items.forEach((line) => {
        const row = createEl('div', 'invoice-row');
        row.appendChild(createEl('span', '', line.concept));
        row.appendChild(createEl('span', 'invoice-row-amt tabular-nums', formatUsd(line.costUsd)));
        uninsuredRowsEl.appendChild(row);
      });
    }

    if (insuredRowsEl) {
      insuredRowsEl.textContent = '';
      scenario.items.forEach((line) => {
        const row = createEl('div', 'invoice-row');
        row.appendChild(createEl('span', '', line.concept));
        row.appendChild(createEl('span', 'invoice-row-amt tabular-nums', 'Cubierto'));
        insuredRowsEl.appendChild(row);
      });
    }

    if (uninsuredTotalLabelEl) {
      uninsuredTotalLabelEl.textContent = `Total factura clínica (${scenario.recoveryDays})`;
    }
    if (uninsuredTotalValEl) {
      uninsuredTotalValEl.textContent = formatUsd(impact.totalInvoiceUsd);
    }
    if (insuredTotalValEl) {
      insuredTotalValEl.textContent = formatUsd(impact.outOfPocketWithPolicyUsd);
    }
    if (simSavingsValEl) {
      simSavingsValEl.textContent = formatUsd(impact.netSavingsAfterPremiumUsd);
    }
  };

  const updateSplit = (pct, animate) => {
    const clamped = Math.max(0, Math.min(100, pct));
    state.splitPct = clamped;
    if (comparisonInsured) {
      comparisonInsured.style.transition = animate ? 'clip-path 320ms var(--ease-out)' : 'none';
      comparisonInsured.style.clipPath = `inset(0 ${100 - clamped}% 0 0)`;
    }
    if (comparisonHandle) {
      comparisonHandle.style.transition = animate ? 'left 320ms var(--ease-out)' : 'none';
      comparisonHandle.style.left = `clamp(22px, ${clamped}%, calc(100% - 22px))`;
      comparisonHandle.setAttribute('aria-valuenow', String(Math.round(clamped)));
    }
    if (segBtnInsured) {
      const active = clamped >= 95;
      segBtnInsured.classList.toggle('is-active', active);
      segBtnInsured.setAttribute('aria-selected', String(active));
    }
    if (segBtnUninsured) {
      const active = clamped <= 5;
      segBtnUninsured.classList.toggle('is-active', active);
      segBtnUninsured.setAttribute('aria-selected', String(active));
    }
  };

  if (comparisonWrap) {
    let isDragging = false;
    comparisonWrap.addEventListener('pointerdown', (e) => {
      isDragging = true;
      comparisonWrap.setPointerCapture(e.pointerId);
      const rect = comparisonWrap.getBoundingClientRect();
      updateSplit(((e.clientX - rect.left) / rect.width) * 100, false);
    });
    comparisonWrap.addEventListener('pointermove', (e) => {
      if (!isDragging) return;
      const rect = comparisonWrap.getBoundingClientRect();
      updateSplit(((e.clientX - rect.left) / rect.width) * 100, false);
    });
    const stopDrag = () => {
      isDragging = false;
    };
    comparisonWrap.addEventListener('pointerup', stopDrag);
    comparisonWrap.addEventListener('pointercancel', stopDrag);
  }

  comparisonHandle?.addEventListener('keydown', (e) => {
    if (e.key === 'ArrowLeft') updateSplit(state.splitPct - 10, true);
    if (e.key === 'ArrowRight') updateSplit(state.splitPct + 10, true);
  });

  segBtnInsured?.addEventListener('click', () => updateSplit(100, true));
  segBtnUninsured?.addEventListener('click', () => updateSplit(0, true));

  renderScenarioTabs();
  renderScenarioComparison();
  updateSplit(state.splitPct, false);

  // Section 3 & 4: Disciplines sync between Bento & Order Configurator
  const bentoDisciplineTabs = document.getElementById('bento-discipline-tabs');
  const disciplineHeadlineEl = document.getElementById('discipline-headline');
  const disciplineDescEl = document.getElementById('discipline-description');
  const disciplineRiskEl = document.getElementById('discipline-risk-text');
  const orderDisciplineChips = document.getElementById('order-discipline-chips');

  const renderDisciplines = () => {
    const currentInfo =
      DISCIPLINES.find((d) => d.id === state.discipline) ?? DISCIPLINES[0];

    if (bentoDisciplineTabs) {
      bentoDisciplineTabs.textContent = '';
      DISCIPLINES.forEach((disc) => {
        const active = state.discipline === disc.id;
        const btn = createEl('button', `discipline-btn${active ? ' is-active' : ''}`, disc.label);
        btn.type = 'button';
        btn.setAttribute('role', 'tab');
        btn.setAttribute('aria-selected', String(active));
        btn.addEventListener('click', () => {
          state.discipline = disc.id;
          renderDisciplines();
        });
        bentoDisciplineTabs.appendChild(btn);
      });
    }

    if (disciplineHeadlineEl) disciplineHeadlineEl.textContent = currentInfo.headline;
    if (disciplineDescEl) disciplineDescEl.textContent = currentInfo.description;
    if (disciplineRiskEl) disciplineRiskEl.textContent = currentInfo.exampleRisk;

    if (orderDisciplineChips) {
      orderDisciplineChips.textContent = '';
      DISCIPLINES.forEach((disc) => {
        const active = state.discipline === disc.id;
        const btn = createEl(
          'button',
          `discipline-chip-btn${active ? ' is-active' : ''}`,
          disc.label
        );
        btn.type = 'button';
        btn.setAttribute('role', 'radio');
        btn.setAttribute('aria-checked', String(active));
        btn.addEventListener('click', () => {
          state.discipline = disc.id;
          renderDisciplines();
        });
        orderDisciplineChips.appendChild(btn);
      });
    }
  };
  renderDisciplines();

  // Section 4: Configurator Applicants Count + Form + Document Capture + WhatsApp Dispatch
  const orderPriceEl = document.getElementById('order-price');
  const orderPriceSubEl = document.getElementById('order-price-sub');
  const decBtn = document.getElementById('applicants-dec-btn');
  const incBtn = document.getElementById('applicants-inc-btn');
  const applicantsInput = document.getElementById('applicants-count-input');
  const applicantsErrorEl = document.getElementById('applicants-count-error');

  const renderApplicantsUI = (syncInputValue = true) => {
    const totalUsd = calculatePremium(state.applicantsCount);
    if (orderPriceEl) orderPriceEl.textContent = formatUsd(totalUsd);
    if (orderPriceSubEl) {
      orderPriceSubEl.textContent = `Prima anual (${state.applicantsCount} ${
        state.applicantsCount === 1 ? 'solicitante' : 'solicitantes'
      })`;
    }
    if (decBtn) decBtn.disabled = state.applicantsCount <= MIN_APPLICANTS;
    if (incBtn) incBtn.disabled = state.applicantsCount >= MAX_APPLICANTS;
    if (syncInputValue && applicantsInput) {
      applicantsInput.value = state.applicantsDraft;
    }
  };

  const clearApplicantsError = () => {
    if (applicantsErrorEl) {
      applicantsErrorEl.textContent = '';
      applicantsErrorEl.hidden = true;
    }
  };

  decBtn?.addEventListener('click', () => {
    const next = normalizeApplicantsCount(state.applicantsCount - 1);
    state.applicantsCount = next;
    state.applicantsDraft = String(next);
    clearApplicantsError();
    renderApplicantsUI(true);
  });

  incBtn?.addEventListener('click', () => {
    const next = normalizeApplicantsCount(state.applicantsCount + 1);
    state.applicantsCount = next;
    state.applicantsDraft = String(next);
    clearApplicantsError();
    renderApplicantsUI(true);
  });

  applicantsInput?.addEventListener('input', (e) => {
    const raw = e.target.value;
    state.applicantsDraft = raw;
    const parsed = Number(raw);
    if (
      raw.trim() !== '' &&
      Number.isInteger(parsed) &&
      parsed >= MIN_APPLICANTS &&
      parsed <= MAX_APPLICANTS
    ) {
      state.applicantsCount = parsed;
      clearApplicantsError();
      renderApplicantsUI(false);
    }
  });

  applicantsInput?.addEventListener('blur', () => {
    const parsed = Number(state.applicantsDraft);
    const normalized =
      state.applicantsDraft.trim() === '' || Number.isNaN(parsed)
        ? MIN_APPLICANTS
        : normalizeApplicantsCount(parsed);
    state.applicantsCount = normalized;
    state.applicantsDraft = String(normalized);
    renderApplicantsUI(true);
  });

  renderApplicantsUI(true);

  // Enrollment form & Document capture
  const fullNameInput = document.getElementById('enroll-name');
  const memberIdInput = document.getElementById('enroll-member');
  const phoneInput = document.getElementById('enroll-phone');
  const emailInput = document.getElementById('enroll-email');
  const errorEls = {
    fullName: document.getElementById('error-fullName'),
    memberId: document.getElementById('error-memberId'),
    phone: document.getElementById('error-phone'),
    email: document.getElementById('error-email'),
    applicantsCount: applicantsErrorEl,
    document: document.getElementById('enroll-doc-error'),
  };

  const docTypeButtons = Array.from(document.querySelectorAll('.doc-type-btn'));
  const fileInput = document.getElementById('enroll-doc-photo');
  const docCaptureBox = document.getElementById('doc-capture-box');
  const docCaptureTitle = document.getElementById('doc-capture-title');
  const docPreviewCard = document.getElementById('doc-preview-card');
  const docPreviewThumb = document.getElementById('doc-preview-thumb');
  const docPreviewName = document.getElementById('doc-preview-name');
  const docPreviewSub = document.getElementById('doc-preview-sub');
  const docRemoveBtn = document.getElementById('doc-remove-btn');
  const waDirectAnchor = document.getElementById('wa-direct-anchor');

  const successBox = document.getElementById('enrollment-success');
  const successTitle = document.getElementById('enrollment-success-title');
  const successText = document.getElementById('enrollment-success-text');
  const openWhatsappBtn = document.getElementById('open-whatsapp-btn');
  const shareDocWhatsappBtn = document.getElementById('share-doc-whatsapp-btn');
  const copyDocImageBtn = document.getElementById('copy-doc-image-btn');
  const enrollmentForm = document.getElementById('enrollment-form');

  const renderErrors = (errors) => {
    Object.entries(errorEls).forEach(([key, el]) => {
      if (!el) return;
      const msg = errors[key];
      if (msg) {
        el.textContent = msg;
        el.hidden = false;
      } else {
        el.textContent = '';
        el.hidden = true;
      }
    });
    docCaptureBox?.classList.toggle('has-error', Boolean(errors.document));
  };

  const renderDocumentUI = () => {
    const label = DOCUMENT_TYPE_LABELS[state.docType];
    docTypeButtons.forEach((btn) => {
      const active = btn.dataset.docType === state.docType;
      btn.classList.toggle('is-active', active);
      btn.setAttribute('aria-checked', String(active));
    });
    if (docCaptureTitle) {
      docCaptureTitle.textContent = `Tomar foto o subir ${label}`;
    }

    const hasDoc = Boolean(state.docPreviewUrl && state.capturedDoc.meta);
    if (docCaptureBox) docCaptureBox.hidden = hasDoc;
    if (docPreviewCard) docPreviewCard.hidden = !hasDoc;

    if (hasDoc && state.capturedDoc.meta) {
      const meta = state.capturedDoc.meta;
      if (docPreviewThumb) {
        docPreviewThumb.src = state.docPreviewUrl;
        docPreviewThumb.alt = `Vista previa de ${DOCUMENT_TYPE_LABELS[meta.type]}`;
      }
      if (docPreviewName) docPreviewName.textContent = meta.fileName;
      if (docPreviewSub) {
        docPreviewSub.textContent = `${DOCUMENT_TYPE_LABELS[meta.type]} · ${formatFileSize(meta.fileSize)}`;
      }
    }
  };

  const revokePreviewUrl = () => {
    if (state.docPreviewUrl) {
      URL.revokeObjectURL(state.docPreviewUrl);
      state.docPreviewUrl = null;
    }
  };

  const applyDocumentFile = (file) => {
    if (!file) return;
    const errorMsg = validateDocumentFile({
      fileType: file.type,
      fileSize: file.size,
    });
    if (errorMsg) {
      revokePreviewUrl();
      state.capturedDoc = { file: null, pngBlob: null, meta: null };
      if (fileInput) fileInput.value = '';
      renderDocumentUI();
      if (errorEls.document) {
        errorEls.document.textContent = errorMsg;
        errorEls.document.hidden = false;
      }
      docCaptureBox?.classList.add('has-error');
      renderDrawer();
      return;
    }

    const seq = ++state.docSelectionSeq;
    revokePreviewUrl();
    state.docPreviewUrl = URL.createObjectURL(file);
    const meta = {
      type: state.docType,
      fileName: file.name,
      fileType: file.type,
      fileSize: file.size,
    };

    state.copiedManual = false;
    state.capturedDoc = {
      file,
      pngBlob: file.type === 'image/png' ? file : null,
      meta,
    };
    if (errorEls.document) {
      errorEls.document.textContent = '';
      errorEls.document.hidden = true;
    }
    docCaptureBox?.classList.remove('has-error');
    renderDocumentUI();
    renderDrawer();

    if (file.type !== 'image/png') {
      void convertImageFileToPngBlob(file)
        .then((pngBlob) => {
          if (state.docSelectionSeq === seq) {
            state.capturedDoc = { file, pngBlob, meta };
          }
        })
        .catch(() => {
          // Clipboard PNG pre-conversion optional
        });
    }
  };

  docTypeButtons.forEach((btn) => {
    btn.addEventListener('click', () => {
      const nextType = btn.dataset.docType;
      if (!nextType) return;
      state.docType = nextType;
      if (state.capturedDoc.meta) {
        state.capturedDoc = {
          ...state.capturedDoc,
          meta: { ...state.capturedDoc.meta, type: nextType },
        };
      }
      renderDocumentUI();
      renderDrawer();
    });
  });

  fileInput?.addEventListener('change', (e) => {
    applyDocumentFile(e.target.files?.[0]);
  });

  docCaptureBox?.addEventListener('dragover', (e) => {
    e.preventDefault();
    docCaptureBox.classList.add('is-drag-over');
  });

  docCaptureBox?.addEventListener('dragleave', () => {
    docCaptureBox.classList.remove('is-drag-over');
  });

  docCaptureBox?.addEventListener('drop', (e) => {
    e.preventDefault();
    docCaptureBox.classList.remove('is-drag-over');
    applyDocumentFile(e.dataTransfer?.files?.[0]);
  });

  docRemoveBtn?.addEventListener('click', () => {
    state.docSelectionSeq += 1;
    revokePreviewUrl();
    state.capturedDoc = { file: null, pngBlob: null, meta: null };
    state.copiedManual = false;
    if (fileInput) fileInput.value = '';
    renderDocumentUI();
    renderDrawer();
  });

  const renderSuccessBox = () => {
    const info = state.submittedInfo;
    if (!successBox) return;
    if (!info) {
      successBox.hidden = true;
      return;
    }

    successBox.hidden = false;
    if (successTitle) {
      successTitle.textContent = `Solicitud lista para envío (${info.refCode})`;
    }
    if (successText) {
      const countLabel = `${info.applicantsCount} ${
        info.applicantsCount === 1 ? 'solicitante' : 'solicitantes'
      }`;
      const priceLabel = `${formatUsd(info.totalUsd)}/año`;
      const nameVal = fullNameInput?.value.trim() || '';

      successText.textContent = '';
      if (info.dispatchMethod === 'native-share') {
        successText.append(
          `Gracias, ${nameVal}. Tu solicitud (${countLabel} · ${priceLabel}) y la foto de tu `
        );
        successText.appendChild(createEl('strong', '', info.docLabel));
        successText.append(' están listas para enviarse juntas por WhatsApp.');
      } else if (info.imageCopied || state.copiedManual) {
        successText.append(`Gracias, ${nameVal}. La imagen de tu `);
        successText.appendChild(createEl('strong', '', info.docLabel));
        successText.append(
          ` fue copiada al portapapeles y tus datos (${countLabel} · ${priceLabel}) están listos en WhatsApp: presiona `
        );
        successText.appendChild(createEl('strong', '', 'Pegar (Ctrl+V / Cmd+V)'));
        successText.append(' en el chat para enviar la foto junto con la solicitud.');
      } else {
        successText.append(
          `Gracias, ${nameVal}. Tus datos (${countLabel} · ${priceLabel}) están listos en WhatsApp al ${CONTACT_PHONE}. Copia la foto de tu `
        );
        successText.appendChild(createEl('strong', '', info.docLabel));
        successText.append(' o adjúntala directamente en el chat al enviar.');
      }
    }

    if (openWhatsappBtn) {
      openWhatsappBtn.href = info.whatsappUrl;
    }

    const nativeShareSupported = canShareFileNatively(state.capturedDoc.file);
    if (shareDocWhatsappBtn) {
      shareDocWhatsappBtn.hidden = !nativeShareSupported;
    }
    if (copyDocImageBtn) {
      copyDocImageBtn.hidden = nativeShareSupported;
      copyDocImageBtn.textContent =
        state.copiedManual || info.imageCopied
          ? 'Foto copiada · Pega en WhatsApp (Ctrl+V)'
          : `Copiar foto de ${info.docLabel} para pegar`;
    }
  };

  const copyCapturedDocToClipboard = () => {
    const blob =
      state.capturedDoc.pngBlob ??
      (state.capturedDoc.file?.type === 'image/png' ? state.capturedDoc.file : null);
    if (!blob) return;
    void writePngBlobToClipboard(blob).then((ok) => {
      if (ok) {
        state.copiedManual = true;
        renderSuccessBox();
      }
    });
  };

  openWhatsappBtn?.addEventListener('click', copyCapturedDocToClipboard);
  copyDocImageBtn?.addEventListener('click', copyCapturedDocToClipboard);
  shareDocWhatsappBtn?.addEventListener('click', () => {
    if (!state.submittedInfo || !state.capturedDoc.file) return;
    void dispatchWhatsAppWithDocument({
      file: state.capturedDoc.file,
      pngBlob: state.capturedDoc.pngBlob,
      text: state.submittedInfo.whatsappText,
      whatsappUrl: state.submittedInfo.whatsappUrl,
      preferNativeShare: true,
      openLink: (url) => {
        if (waDirectAnchor) {
          waDirectAnchor.href = url;
          waDirectAnchor.click();
        }
      },
    });
  });

  enrollmentForm?.addEventListener('submit', (e) => {
    e.preventDefault();
    const fullName = fullNameInput?.value ?? '';
    const memberId = memberIdInput?.value ?? '';
    const phone = phoneInput?.value ?? '';
    const email = emailInput?.value ?? '';
    const parsedDraft =
      state.applicantsDraft.trim() === '' ? NaN : Number(state.applicantsDraft);

    const validation = validateEnrollmentForm({
      fullName,
      memberId,
      phone,
      email,
      discipline: state.discipline,
      applicantsCount: parsedDraft,
      document: state.capturedDoc.meta,
    });

    if (!validation.isValid) {
      renderErrors(validation.errors);
      state.submittedInfo = null;
      renderSuccessBox();
      return;
    }

    const finalCount = normalizeApplicantsCount(parsedDraft);
    const finalTotalUsd = calculatePremium(finalCount);
    renderErrors({});
    state.copiedManual = false;

    const refCode = `CIVG-${Date.now().toString().slice(-5)}`;
    const params = {
      fullName,
      memberId,
      phone,
      email,
      applicantsCount: finalCount,
      discipline: state.discipline,
      documentType: state.docType,
      documentFileName: state.capturedDoc.meta?.fileName,
      refCode,
    };
    const whatsappText = buildEnrollmentWhatsAppText(params);
    const whatsappUrl = buildEnrollmentWhatsAppUrl(params);

    void dispatchWhatsAppWithDocument({
      file: state.capturedDoc.file,
      pngBlob: state.capturedDoc.pngBlob,
      text: whatsappText,
      whatsappUrl,
      openLink: (url) => {
        if (waDirectAnchor) {
          waDirectAnchor.href = url;
          waDirectAnchor.click();
        }
      },
    }).then((result) => {
      state.submittedInfo = {
        refCode,
        whatsappUrl,
        whatsappText,
        docLabel: DOCUMENT_TYPE_LABELS[state.docType],
        applicantsCount: finalCount,
        totalUsd: finalTotalUsd,
        dispatchMethod: result.method,
        imageCopied: result.imageCopied,
      };
      renderSuccessBox();
    });
  });

  // Slide-over Request Drawer
  const bagTriggerBtn = document.getElementById('bag-trigger');
  const bagCountEl = document.getElementById('bag-count');
  const drawerBackdrop = document.getElementById('drawer-backdrop');
  const bagDrawer = document.getElementById('bag-drawer');
  const drawerCloseBtn = document.getElementById('drawer-close');
  const drawerEmptyEl = document.getElementById('drawer-empty');
  const drawerEmptyCta = document.getElementById('drawer-empty-cta');
  const drawerItemsEl = document.getElementById('drawer-items');
  const drawerFooterEl = document.getElementById('drawer-footer');
  const drawerTotalLabelEl = document.getElementById('drawer-total-label');
  const drawerTotalEl = document.getElementById('drawer-total');
  const drawerDocNoteEl = document.getElementById('drawer-doc-note');
  const drawerWhatsappBtn = document.getElementById('drawer-whatsapp-btn');
  const checkoutBtn = document.getElementById('checkout-btn');

  const getBagContext = () => ({
    fullName: fullNameInput?.value ?? '',
    memberId: memberIdInput?.value ?? '',
    phone: phoneInput?.value ?? '',
    email: emailInput?.value ?? '',
    document: state.capturedDoc.meta,
  });

  const renderDrawer = () => {
    const summary = calculateBagSummary(state.bag);
    if (bagCountEl) bagCountEl.textContent = String(summary.totalPolicies);
    if (drawerBackdrop) drawerBackdrop.hidden = !state.drawerOpen;
    if (bagDrawer) bagDrawer.hidden = !state.drawerOpen;

    const isEmpty = state.bag.length === 0;
    if (drawerEmptyEl) drawerEmptyEl.hidden = !isEmpty;
    if (drawerItemsEl) drawerItemsEl.hidden = isEmpty;
    if (drawerFooterEl) drawerFooterEl.hidden = isEmpty;

    if (drawerItemsEl && !isEmpty) {
      drawerItemsEl.textContent = '';
      state.bag.forEach((item, idx) => {
        const applicantsLabel = `${item.applicantsCount} ${
          item.applicantsCount === 1 ? 'solicitante' : 'solicitantes'
        }`;
        const discLabel =
          DISCIPLINES.find((d) => d.id === item.discipline)?.label ?? item.discipline;
        const lineTotal = item.unitPremiumUsd * item.applicantsCount * item.qty;

        const row = createEl('div', 'bag-item');
        const img = createEl('img', 'bag-item-thumb');
        img.src = POSTER_IMAGE_SRC;
        img.alt = 'Póliza de Accidentes para Deportistas CIVG';
        img.referrerPolicy = 'no-referrer';
        row.appendChild(img);

        const info = createEl('div', 'bag-item-info');
        info.appendChild(
          createEl('div', 'bag-item-name', `Póliza Deportistas · ${applicantsLabel}`)
        );
        info.appendChild(
          createEl(
            'div',
            'bag-item-meta tabular-nums',
            `${discLabel} · ${formatUsd(lineTotal)} / año`
          )
        );

        const qtyRow = createEl('div', 'bag-qty-row');
        const decQtyBtn = createEl('button', 'qty-btn', '-');
        decQtyBtn.type = 'button';
        decQtyBtn.setAttribute('aria-label', `Disminuir cantidad de ${applicantsLabel}`);
        decQtyBtn.addEventListener('click', () => updateBagQty(idx, -1));

        const qtyVal = createEl('span', 'bag-qty tabular-nums', String(item.qty));

        const incQtyBtn = createEl('button', 'qty-btn', '+');
        incQtyBtn.type = 'button';
        incQtyBtn.setAttribute('aria-label', `Aumentar cantidad de ${applicantsLabel}`);
        incQtyBtn.addEventListener('click', () => updateBagQty(idx, 1));

        qtyRow.append(decQtyBtn, qtyVal, incQtyBtn);
        info.appendChild(qtyRow);
        row.appendChild(info);
        drawerItemsEl.appendChild(row);
      });
    }

    if (drawerTotalLabelEl) {
      drawerTotalLabelEl.textContent = `Total anual (${summary.totalPolicies} ${
        summary.totalPolicies === 1 ? 'póliza' : 'pólizas'
      })`;
    }
    if (drawerTotalEl) {
      drawerTotalEl.textContent = formatUsd(summary.totalUsd);
    }
    if (drawerDocNoteEl) {
      if (state.capturedDoc.meta) {
        drawerDocNoteEl.hidden = false;
        drawerDocNoteEl.textContent = '';
        drawerDocNoteEl.append('Documento incluido: ');
        drawerDocNoteEl.appendChild(
          createEl('strong', '', DOCUMENT_TYPE_LABELS[state.capturedDoc.meta.type])
        );
        drawerDocNoteEl.append(` (${state.capturedDoc.meta.fileName})`);
      } else {
        drawerDocNoteEl.hidden = true;
      }
    }
    if (drawerWhatsappBtn) {
      drawerWhatsappBtn.href = buildBagWhatsAppUrl(state.bag, getBagContext());
    }
    if (checkoutBtn) {
      checkoutBtn.disabled = state.confirmed;
      checkoutBtn.textContent = state.confirmed
        ? 'Solicitud Confirmada'
        : 'Confirmar Solicitud';
    }
  };

  const cancelPendingConfirm = () => {
    if (state.confirmTimer !== null) {
      window.clearTimeout(state.confirmTimer);
      state.confirmTimer = null;
      state.confirmed = false;
    }
  };

  const updateBagQty = (idx, delta) => {
    cancelPendingConfirm();
    const updatedQty = state.bag[idx].qty + delta;
    if (updatedQty <= 0) {
      state.bag.splice(idx, 1);
    } else {
      state.bag[idx] = { ...state.bag[idx], qty: updatedQty };
    }
    renderDrawer();
  };

  const openDrawer = () => {
    state.drawerOpen = true;
    renderDrawer();
  };

  const closeDrawer = () => {
    state.drawerOpen = false;
    renderDrawer();
  };

  bagTriggerBtn?.addEventListener('click', openDrawer);
  drawerCloseBtn?.addEventListener('click', closeDrawer);
  drawerBackdrop?.addEventListener('click', closeDrawer);
  drawerEmptyCta?.addEventListener('click', closeDrawer);

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && state.drawerOpen) {
      closeDrawer();
    }
  });

  drawerWhatsappBtn?.addEventListener('click', () => {
    const blob =
      state.capturedDoc.pngBlob ??
      (state.capturedDoc.file?.type === 'image/png' ? state.capturedDoc.file : null);
    if (blob) {
      void writePngBlobToClipboard(blob);
    }
  });

  checkoutBtn?.addEventListener('click', () => {
    if (state.confirmed) return;
    cancelPendingConfirm();
    state.confirmed = true;
    renderDrawer();
    state.confirmTimer = window.setTimeout(() => {
      state.confirmTimer = null;
      state.bag = [];
      state.confirmed = false;
      state.drawerOpen = false;
      renderDrawer();
    }, 1100);
  });

  [fullNameInput, memberIdInput, phoneInput, emailInput].forEach((input) => {
    input?.addEventListener('input', () => {
      if (state.drawerOpen) renderDrawer();
    });
  });

  renderDocumentUI();
  renderDrawer();
});

(function () {
    "use strict";

    /* =========================================================
       STATE
    ========================================================= */
    const state = {
        step: 0,
        multi: { estilos: [], atmosfera: [], faq: [] },
        single: { diferencial: null, local: null, portfolio: null, provaSocial: null },
        toggles: { bioHelp: false, soAgendamento: false },
        skips: { horario: false, referencias: false },
        horariosPorDia: {},   // { 'Seg': { open: '09:00', close: '18:00' }, ... }
        palette: [],
        paletteSkipped: false
    };

    const DIAS_ORDER = ['Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb', 'Dom'];

    const steps = Array.from(document.querySelectorAll('.step'));
    const TOTAL = steps.length;
    const progressBar = document.getElementById('progressBar');
    const stepCounter = document.getElementById('stepCounter');
    const navBar = document.getElementById('navBar');
    const btnNext = document.getElementById('btnNext');
    const btnBack = document.getElementById('btnBack');

    /* =========================================================
       NAVIGATION — animated transitions
    ========================================================= */
    let transitioning = false;

    function showStep(n, direction) {
        if (transitioning) return;
        const prev = state.step;

        // Determine slide direction: forward = right-to-left, back = left-to-right
        const dir = direction !== undefined ? direction : (n > prev ? 1 : -1);

        const prevEl = steps[prev];
        const nextEl = steps[n];

        if (prev === n) return;

        transitioning = true;

        // Prepare next element: start off-screen
        nextEl.style.transition = 'none';
        nextEl.style.opacity = '0';
        nextEl.style.transform = 'translateX(' + (dir > 0 ? '40px' : '-40px') + ')';
        nextEl.classList.add('active');
        nextEl.style.visibility = 'visible';

        // Animate out the previous
        prevEl.style.transition = 'opacity 0.32s ease, transform 0.32s ease';
        prevEl.style.opacity = '0';
        prevEl.style.transform = 'translateX(' + (dir > 0 ? '-40px' : '40px') + ')';

        // On next frame, animate in the next
        requestAnimationFrame(() => {
            requestAnimationFrame(() => {
                nextEl.style.transition = 'opacity 0.35s ease, transform 0.35s ease';
                nextEl.style.opacity = '1';
                nextEl.style.transform = 'translateX(0)';
            });
        });

        setTimeout(() => {
            prevEl.classList.remove('active');
            prevEl.style.opacity = '';
            prevEl.style.transform = '';
            prevEl.style.transition = '';
            prevEl.style.visibility = '';
            nextEl.style.transition = '';
            nextEl.style.transform = '';
            nextEl.style.opacity = '';

            state.step = n;
            transitioning = false;

            const pct = (n / (TOTAL - 1)) * 100;
            progressBar.style.width = pct + '%';
            stepCounter.innerHTML = '<b>' + String(n).padStart(2, '0') + '</b> / ' + (TOTAL - 1);

            if (n === 0) {
                navBar.style.display = 'none';
            } else if (n === TOTAL - 1) {
                navBar.style.display = 'none';
                buildReview();
            } else {
                navBar.style.display = 'flex';
                btnBack.disabled = false;
                refreshNextState();
            }
            window.scrollTo(0, 0);
        }, 380);

        // Update counter immediately for responsiveness
        state.step = n;
        const pct = (n / (TOTAL - 1)) * 100;
        progressBar.style.width = pct + '%';
        stepCounter.innerHTML = '<b>' + String(n).padStart(2, '0') + '</b> / ' + (TOTAL - 1);

        if (n === 0) {
            navBar.style.display = 'none';
        } else if (n === TOTAL - 1) {
            navBar.style.display = 'none';
        } else {
            navBar.style.display = 'flex';
            btnBack.disabled = false;
            refreshNextState();
        }
        window.scrollTo(0, 0);
    }

    function initStep() {
        // Show step 0 immediately without animation
        steps[0].classList.add('active');
        steps[0].style.opacity = '1';
        steps[0].style.transform = 'translateX(0)';
        steps[0].style.visibility = 'visible';
        state.step = 0;
        navBar.style.display = 'none';
        progressBar.style.width = '0%';
        stepCounter.innerHTML = '<b>00</b> / ' + (TOTAL - 1);
    }

    function goNext() {
        if (transitioning) return;
        if (state.step === 0) { showStep(1, 1); return; }
        if (state.step >= TOTAL - 1) return;
        if (!validateStep(state.step)) {
            btnNext.classList.add('hint-shake');
            setTimeout(() => btnNext.classList.remove('hint-shake'), 400);
            return;
        }
        showStep(state.step + 1, 1);
    }

    function goBack() {
        if (transitioning) return;
        if (state.step <= 0) return;
        showStep(state.step - 1, -1);
    }

    document.getElementById('btnStart').addEventListener('click', goNext);
    btnNext.addEventListener('click', goNext);
    btnBack.addEventListener('click', goBack);

    document.addEventListener('keydown', function (e) {
        if (e.key !== 'Enter') return;
        const tag = document.activeElement.tagName;
        if (tag === 'TEXTAREA' && !(e.ctrlKey || e.metaKey)) return;
        e.preventDefault();
        goNext();
    });

    /* =========================================================
       VALIDATION
    ========================================================= */
    function refreshNextState() {
        const ok = validateStep(state.step);
        btnNext.classList.toggle('disabled', !ok);
    }

    function val(id) { const el = document.getElementById(id); return el ? el.value.trim() : ''; }

    function validateStep(n) {
        switch (n) {
            case 1: return val('f_nomePrincipal').length > 0;
            case 2: return state.toggles.bioHelp || val('f_bio').length > 0;
            case 3: return state.multi.estilos.length > 0 || val('f_outroEstilo').length > 0;
            case 4: return !!state.single.diferencial;
            case 5: return state.skips.horario || Object.keys(state.horariosPorDia).length > 0;
            case 6: return !!state.single.local;
            case 7: return state.palette.length > 0 || state.paletteSkipped;
            case 8: return state.multi.atmosfera.length > 0 || val('f_outroAtmosfera').length > 0;
            case 9: return !!state.single.portfolio;
            case 10: return val('f_instagram').length > 0 || val('f_whatsapp').length > 0;
            case 11: return true;
            case 12: return true;
            case 13: return true;
            case 14: return !!state.single.provaSocial;
            case 15: return true;
            case 16: return val('f_nomeCompleto').length > 0 && val('f_whatsappFinal').length > 0;
            default: return true;
        }
    }

    document.querySelectorAll('input,textarea').forEach(el => {
        el.addEventListener('input', refreshNextState);
    });

    /* =========================================================
       GENERIC MULTI-SELECT CHIP GROUPS
    ========================================================= */
    function setupChipGroup(gridId, arrKey, outroChipId, condId, outroInputId) {
        const grid = document.getElementById(gridId);
        if (!grid) return;
        grid.querySelectorAll('.chip').forEach(chip => {
            chip.addEventListener('click', () => {
                const v = chip.dataset.value;
                if (v === '__outro') {
                    chip.classList.toggle('selected');
                    const cond = document.getElementById(condId);
                    cond.classList.toggle('open', chip.classList.contains('selected'));
                    if (chip.classList.contains('selected')) {
                        setTimeout(() => document.getElementById(outroInputId).focus(), 350);
                    }
                    refreshNextState();
                    return;
                }
                chip.classList.toggle('selected');
                const arr = state.multi[arrKey];
                const idx = arr.indexOf(v);
                if (chip.classList.contains('selected') && idx === -1) arr.push(v);
                if (!chip.classList.contains('selected') && idx > -1) arr.splice(idx, 1);
                refreshNextState();
            });
        });
    }
    setupChipGroup('grid_estilos', 'estilos', 'chip_outroEstilo', 'cond_outroEstilo', 'f_outroEstilo');
    setupChipGroup('grid_atmosfera', 'atmosfera', 'chip_outroAtmosfera', 'cond_outroAtmosfera', 'f_outroAtmosfera');

    /* inspiration chips */
    document.querySelectorAll('#grid_inspiraUnico .chip').forEach(chip => {
        chip.addEventListener('click', () => {
            const ta = document.getElementById('f_diferencialUnico');
            const insert = chip.dataset.insert;
            ta.value = ta.value ? (ta.value.replace(/\n?$/, '') + '\n' + insert) : insert;
            ta.focus();
            chip.classList.add('selected');
            setTimeout(() => chip.classList.remove('selected'), 600);
            refreshNextState();
        });
    });

    /* =========================================================
       DAYS — per-day hours
    ========================================================= */
    const diasContainer = document.getElementById('horariosPorDiaContainer');

    function renderDiaHours() {
        diasContainer.innerHTML = '';
        const selectedDias = DIAS_ORDER.filter(d => state.horariosPorDia.hasOwnProperty(d));
        if (selectedDias.length === 0) return;

        selectedDias.forEach(dia => {
            const block = document.createElement('div');
            block.className = 'day-hours-block';
            block.innerHTML =
                '<span class="day-label">' + dia + '</span>' +
                '<div class="day-times">' +
                '<div class="day-time-field"><label>Abre</label><input type="time" data-dia="' + dia + '" data-tipo="open" value="' + (state.horariosPorDia[dia].open || '') + '"></div>' +
                '<span class="time-sep">–</span>' +
                '<div class="day-time-field"><label>Fecha</label><input type="time" data-dia="' + dia + '" data-tipo="close" value="' + (state.horariosPorDia[dia].close || '') + '"></div>' +
                '</div>';
            diasContainer.appendChild(block);
        });

        // Bind time inputs
        diasContainer.querySelectorAll('input[type=time]').forEach(input => {
            input.addEventListener('change', () => {
                const d = input.dataset.dia;
                const t = input.dataset.tipo;
                if (!state.horariosPorDia[d]) state.horariosPorDia[d] = {};
                state.horariosPorDia[d][t] = input.value;
                refreshNextState();
            });
        });
    }

    // Dias chip group — manual setup (not using generic, because it drives day-hours blocks)
    document.querySelectorAll('#grid_dias .chip').forEach(chip => {
        chip.addEventListener('click', () => {
            const dia = chip.dataset.value;
            chip.classList.toggle('selected');
            if (chip.classList.contains('selected')) {
                if (!state.horariosPorDia[dia]) state.horariosPorDia[dia] = { open: '', close: '' };
            } else {
                delete state.horariosPorDia[dia];
            }
            renderDiaHours();
            refreshNextState();
        });
    });

    /* =========================================================
       SINGLE-SELECT OPTION CARDS
    ========================================================= */
    function setupCardGroup(gridId, stateKey, onSelect) {
        const grid = document.getElementById(gridId);
        if (!grid) return;
        grid.querySelectorAll('.opt-card').forEach(card => {
            card.addEventListener('click', () => {
                grid.querySelectorAll('.opt-card').forEach(c => c.classList.remove('selected'));
                card.classList.add('selected');
                state.single[stateKey] = card.dataset.value;
                if (onSelect) onSelect(card.dataset.value);
                refreshNextState();
            });
        });
    }
    setupCardGroup('grid_diferencial', 'diferencial');
    setupCardGroup('grid_local', 'local');
    setupCardGroup('grid_provaSocial', 'provaSocial');
    setupCardGroup('grid_portfolio', 'portfolio', (v) => {
        document.getElementById('cond_driveLink').classList.toggle('open', v === 'drive');
    });

    /* =========================================================
       TOGGLES & SKIP BUTTONS
    ========================================================= */
    function setupToggle(id, key) {
        const row = document.getElementById(id);
        if (!row) return;
        row.addEventListener('click', () => {
            row.classList.toggle('on');
            state.toggles[key] = row.classList.contains('on');
            if (key === 'bioHelp') {
                document.getElementById('f_bio').disabled = state.toggles.bioHelp;
                document.getElementById('f_bio').style.opacity = state.toggles.bioHelp ? .35 : 1;
            }
            refreshNextState();
        });
    }
    setupToggle('toggle_bioHelp', 'bioHelp');
    setupToggle('toggle_soAgendamento', 'soAgendamento');

    function setupSkip(id, key) {
        const btn = document.getElementById(id);
        if (!btn) return;
        btn.addEventListener('click', () => {
            btn.classList.toggle('active');
            state.skips[key] = btn.classList.contains('active');
            refreshNextState();
        });
    }
    setupSkip('skip_horario', 'horario');
    setupSkip('skip_referencias', 'referencias');

    /* =========================================================
       FAQ CHECKLIST
    ========================================================= */
    document.querySelectorAll('#grid_faq .faq-item').forEach(item => {
        item.addEventListener('click', () => {
            item.classList.toggle('selected');
            const v = item.dataset.value;
            const idx = state.multi.faq.indexOf(v);
            if (item.classList.contains('selected') && idx === -1) state.multi.faq.push(v);
            if (!item.classList.contains('selected') && idx > -1) state.multi.faq.splice(idx, 1);
        });
    });

    /* =========================================================
       DYNAMIC LIST — REFERÊNCIAS
    ========================================================= */
    window.removeDynItem = function (btn) {
        const item = btn.closest('.dyn-item');
        const list = item.parentElement;
        if (list.children.length > 1) item.remove();
        else item.querySelector('input').value = '';
    };
    document.getElementById('btnAddRef').addEventListener('click', () => {
        const list = document.getElementById('listaReferencias');
        const div = document.createElement('div');
        div.className = 'dyn-item';
        div.innerHTML = '<input type="text" class="ref-input" placeholder="Link ou nome da referência"><button class="dyn-remove" onclick="removeDynItem(this)">×</button>';
        list.appendChild(div);
        div.querySelector('input').focus();
    });

    /* =========================================================
       COLOR PICKER — presets navigate, don't auto-add
    ========================================================= */
    const canvas = document.getElementById('satvalCanvas');
    const ctx = canvas.getContext('2d');
    const pickerCard = document.getElementById('pickerCard');
    const thumb = document.getElementById('pickerThumb');
    const hueSlider = document.getElementById('hueSlider');
    const hexInput = document.getElementById('hexInput');
    const hexSwatch = document.getElementById('hexSwatch');
    let currentHue = 0;
    let currentHex = 'FF0000';
    // thumb position as fractions 0..1
    let thumbFracX = 1.0;
    let thumbFracY = 0.0;

    function hsvToHex(h, s, v) {
        s /= 100; v /= 100;
        const c = v * s, x = c * (1 - Math.abs((h / 60) % 2 - 1)), m = v - c;
        let r, g, b;
        if (h < 60) { r = c; g = x; b = 0; } else if (h < 120) { r = x; g = c; b = 0; }
        else if (h < 180) { r = 0; g = c; b = x; } else if (h < 240) { r = 0; g = x; b = c; }
        else if (h < 300) { r = x; g = 0; b = c; } else { r = c; g = 0; b = x; }
        const toHex = n => Math.round((n + m) * 255).toString(16).padStart(2, '0');
        return (toHex(r) + toHex(g) + toHex(b)).toUpperCase();
    }

    function hexToHsv(hex) {
        let r = parseInt(hex.slice(0, 2), 16) / 255;
        let g = parseInt(hex.slice(2, 4), 16) / 255;
        let b = parseInt(hex.slice(4, 6), 16) / 255;
        const max = Math.max(r, g, b), min = Math.min(r, g, b);
        const d = max - min;
        let h = 0;
        if (d !== 0) {
            if (max === r) h = ((g - b) / d + (g < b ? 6 : 0)) * 60;
            else if (max === g) h = ((b - r) / d + 2) * 60;
            else h = ((r - g) / d + 4) * 60;
        }
        const s = max === 0 ? 0 : (d / max) * 100;
        const v = max * 100;
        return { h: Math.round(h), s, v };
    }

    function drawCanvas(hue) {
        const w = canvas.width, h = canvas.height;
        ctx.fillStyle = 'hsl(' + hue + ',100%,50%)';
        ctx.fillRect(0, 0, w, h);
        let wg = ctx.createLinearGradient(0, 0, w, 0);
        wg.addColorStop(0, 'rgba(255,255,255,1)');
        wg.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.fillStyle = wg; ctx.fillRect(0, 0, w, h);
        let bg = ctx.createLinearGradient(0, 0, 0, h);
        bg.addColorStop(0, 'rgba(0,0,0,0)');
        bg.addColorStop(1, 'rgba(0,0,0,1)');
        ctx.fillStyle = bg; ctx.fillRect(0, 0, w, h);
    }
    drawCanvas(0);

    function updateThumbPosition() {
        const rect = pickerCard.getBoundingClientRect();
        const x = thumbFracX * rect.width;
        const y = thumbFracY * rect.height;
        thumb.style.left = x + 'px';
        thumb.style.top = y + 'px';
        thumb.style.right = 'auto';
    }

    function setColorFromHex(hex) {
        currentHex = hex.toUpperCase();
        hexInput.value = currentHex;
        hexSwatch.style.background = '#' + currentHex;
    }

    // Navigate the picker to a given hex — updates hue, canvas and thumb position
    function navigatePickerToHex(hex) {
        const { h, s, v } = hexToHsv(hex);
        currentHue = h;
        hueSlider.value = h;
        drawCanvas(h);
        thumbFracX = s / 100;
        thumbFracY = 1 - (v / 100);
        updateThumbPosition();
        setColorFromHex(hex);
    }

    navigatePickerToHex('FF0000');

    function pickAt(clientX, clientY) {
        const rect = pickerCard.getBoundingClientRect();
        let x = Math.min(Math.max(clientX - rect.left, 0), rect.width);
        let y = Math.min(Math.max(clientY - rect.top, 0), rect.height);
        thumbFracX = x / rect.width;
        thumbFracY = y / rect.height;
        thumb.style.left = x + 'px';
        thumb.style.top = y + 'px';
        thumb.style.right = 'auto';
        const s = thumbFracX * 100;
        const v = 100 - thumbFracY * 100;
        setColorFromHex(hsvToHex(currentHue, s, v));
    }

    let dragging = false;
    pickerCard.addEventListener('mousedown', e => { dragging = true; pickAt(e.clientX, e.clientY); });
    window.addEventListener('mousemove', e => { if (dragging) pickAt(e.clientX, e.clientY); });
    window.addEventListener('mouseup', () => dragging = false);
    pickerCard.addEventListener('touchstart', e => { pickAt(e.touches[0].clientX, e.touches[0].clientY); }, { passive: true });
    pickerCard.addEventListener('touchmove', e => { e.preventDefault(); pickAt(e.touches[0].clientX, e.touches[0].clientY); }, { passive: false });

    hueSlider.addEventListener('input', () => {
        currentHue = parseInt(hueSlider.value, 10);
        drawCanvas(currentHue);
        const s = thumbFracX * 100;
        const v = 100 - thumbFracY * 100;
        setColorFromHex(hsvToHex(currentHue, s, v));
    });

    hexInput.addEventListener('input', () => {
        const clean = hexInput.value.replace(/[^0-9a-fA-F]/g, '').slice(0, 6);
        if (clean.length === 6) {
            hexSwatch.style.background = '#' + clean;
            currentHex = clean.toUpperCase();
        }
    });

    // Preset dots — ONLY navigate the picker, do NOT auto-add
    const PRESETS = ['C9A45C', '0A0A0A', 'F2EFE9', '8B1E1E', '1F3D2B', '1E3A8A', '5B2A86', 'C97B84', '2E2E2E', 'D96B3E'];
    const presetsRow = document.getElementById('presetsRow');
    PRESETS.forEach(hex => {
        const dot = document.createElement('div');
        dot.className = 'preset-dot';
        dot.style.background = '#' + hex;
        dot.title = 'Navegar para #' + hex;
        dot.addEventListener('click', () => {
            navigatePickerToHex(hex);
            // Visual feedback
            dot.classList.add('selected');
            setTimeout(() => dot.classList.remove('selected'), 500);
        });
        presetsRow.appendChild(dot);
    });

    function addColorToPalette(hex) {
        if (state.palette.length >= 5) return;
        if (state.palette.includes(hex.toUpperCase())) return;
        state.palette.push(hex.toUpperCase());
        state.paletteSkipped = false;
        document.getElementById('btnNoPref').classList.remove('active');
        renderPalette();
        refreshNextState();
    }
    document.getElementById('btnAddColor').addEventListener('click', () => addColorToPalette(currentHex));

    function renderPalette() {
        const items = document.getElementById('paletteItems');
        const empty = document.getElementById('paletteEmpty');
        const title = document.getElementById('paletteTitle');
        title.textContent = 'Paleta Selecionada (' + state.palette.length + '/5)';
        document.getElementById('btnAddColor').disabled = state.palette.length >= 5;
        if (state.palette.length === 0) {
            empty.style.display = 'flex'; items.style.display = 'none'; items.innerHTML = '';
            return;
        }
        empty.style.display = 'none'; items.style.display = 'flex';
        items.innerHTML = state.palette.map((hex, i) =>
            '<div class="palette-swatch-row"><div class="dot" style="background:#' + hex + '"></div><span class="hex">#' + hex + '</span><button data-i="' + i + '">×</button></div>'
        ).join('');
        items.querySelectorAll('button').forEach(b => {
            b.addEventListener('click', () => {
                state.palette.splice(parseInt(b.dataset.i, 10), 1);
                renderPalette();
                refreshNextState();
            });
        });
    }

    document.getElementById('btnNoPref').addEventListener('click', function () {
        this.classList.toggle('active');
        state.paletteSkipped = this.classList.contains('active');
        if (state.paletteSkipped) { state.palette = []; renderPalette(); }
        refreshNextState();
    });

    /* =========================================================
       REVIEW — WhatsApp only (+ Instagram)
       Número: 5573991989629
    ========================================================= */
    function collectData() {
        const horarios = Object.entries(state.horariosPorDia).map(([dia, h]) =>
            dia + ': ' + (h.open || '--') + ' às ' + (h.close || '--')
        ).join(', ');

        return {
            identidade: {
                nomePrincipal: val('f_nomePrincipal'),
                nomeTatuador: val('f_nomeTatuador')
            },
            bio: state.toggles.bioHelp ? '(Onzy escreve com base nas respostas)' : val('f_bio'),
            estilos: state.multi.estilos.concat(val('f_outroEstilo') ? [val('f_outroEstilo')] : []),
            diferencial: state.single.diferencial,
            diferencialTexto: val('f_diferencialTexto'),
            atendimento: {
                horarios: state.skips.horario ? 'combinar depois' : horarios,
                soAgendamento: state.toggles.soAgendamento
            },
            local: { tipo: state.single.local, texto: val('f_localTexto') },
            paleta: state.paletteSkipped ? 'sem preferência' : state.palette,
            atmosfera: state.multi.atmosfera.concat(val('f_outroAtmosfera') ? [val('f_outroAtmosfera')] : []),
            portfolio: { tipo: state.single.portfolio, driveLink: val('f_driveLink') },
            redes: { instagram: val('f_instagram'), whatsapp: val('f_whatsapp'), tiktok: val('f_tiktok'), outro: val('f_outroLink') },
            diferencialUnico: val('f_diferencialUnico'),
            referencias: Array.from(document.querySelectorAll('.ref-input')).map(i => i.value.trim()).filter(Boolean),
            faq: { selecionadas: state.multi.faq, extra: val('f_faqExtra') },
            provaSocial: state.single.provaSocial,
            ideiasLivres: val('f_ideiasLivres'),
            contatoFinal: { nome: val('f_nomeCompleto'), whatsapp: val('f_whatsappFinal'), melhorHorario: val('f_melhorHorario') }
        };
    }

    function toWhatsText(d) {
        const nl = '\n';
        const sep = '─────────────────────';
        let t = '🖤 *BRIEFING DE MARCA — ONZY COMPANY*' + nl + sep + nl + nl;

        t += '📋 *Identidade*' + nl;
        t += 'Nome: *' + d.identidade.nomePrincipal + '*';
        if (d.identidade.nomeTatuador) t += ' (' + d.identidade.nomeTatuador + ')';
        t += nl + nl;

        t += '✍️ *Bio/Apresentação*' + nl + d.bio + nl + nl;

        t += '🎨 *Estilos*' + nl + d.estilos.join(', ') + nl + nl;

        t += '⚡ *Diferencial*' + nl;
        t += d.diferencial + (d.diferencialTexto ? ' — ' + d.diferencialTexto : '') + nl + nl;

        t += '📅 *Atendimento*' + nl;
        t += d.atendimento.horarios + nl;
        if (d.atendimento.soAgendamento) t += '(Somente com agendamento prévio)' + nl;
        t += nl;

        t += '📍 *Local*' + nl + (d.local.tipo || '') + ' ' + (d.local.texto || '') + nl + nl;

        t += '🎨 *Paleta de cores*' + nl;
        t += (Array.isArray(d.paleta) ? d.paleta.map(h => '#' + h).join(', ') : d.paleta) + nl + nl;

        t += '🌫️ *Atmosfera do site*' + nl + d.atmosfera.join(', ') + nl + nl;

        t += '📸 *Portfólio*' + nl + (d.portfolio.tipo || '');
        if (d.portfolio.driveLink) t += ' → ' + d.portfolio.driveLink;
        t += nl + nl;

        t += '📲 *Redes sociais*' + nl;
        if (d.redes.instagram) t += 'Instagram: ' + d.redes.instagram + nl;
        if (d.redes.whatsapp) t += 'WhatsApp: ' + d.redes.whatsapp + nl;
        if (d.redes.tiktok) t += 'TikTok: ' + d.redes.tiktok + nl;
        if (d.redes.outro) t += 'Outro: ' + d.redes.outro + nl;
        t += nl;

        t += '✨ *O que te torna único*' + nl + (d.diferencialUnico || '(não preenchido)') + nl + nl;

        if (d.referencias.length) {
            t += '🔗 *Referências*' + nl + d.referencias.join(nl) + nl + nl;
        }

        if (d.faq.selecionadas.length) {
            t += '❓ *FAQ*' + nl + d.faq.selecionadas.join(nl);
            if (d.faq.extra) t += nl + 'Extra: ' + d.faq.extra;
            t += nl + nl;
        }

        t += '💬 *Prova social*' + nl + (d.provaSocial || '(não selecionado)') + nl + nl;

        if (d.ideiasLivres) {
            t += '💡 *Ideias livres*' + nl + d.ideiasLivres + nl + nl;
        }

        t += sep + nl;
        t += '👤 *Contato*' + nl;
        t += 'Nome: ' + d.contatoFinal.nome + nl;
        t += 'WhatsApp: ' + d.contatoFinal.whatsapp;
        if (d.contatoFinal.melhorHorario) t += nl + 'Melhor horário: ' + d.contatoFinal.melhorHorario;

        return t;
    }

    function buildReview() {
        const data = collectData();
        const text = toWhatsText(data);

        // api.whatsapp.com/send works on both mobile (opens app) and desktop (opens WhatsApp Web directly)
        document.getElementById('btnSendWhats').href =
            'https://api.whatsapp.com/send?phone=5573991989629&text=' + encodeURIComponent(text);
    }

    /* init */
    initStep();
})();

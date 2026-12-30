/* Orderly Books — free embeddable SARS tax calculator.
 * Calculation logic mirrors src/lib/sarsRules.ts in the Orderly Books app.
 * Rules are versioned data (/sars-rules.json), auto-selected by date and
 * refreshed silently once a day; the bundled copy works offline.
 */
(() => {
  'use strict';

  const RULES_URL = '/sars-rules.json';
  const STORAGE_KEY = 'orderlybooks.embed.sarsRules.v1';
  const CHECK_KEY = 'orderlybooks.embed.sarsCheck.v1';
  const CHECK_INTERVAL_MS = 24 * 60 * 60 * 1000;
  const SARS_SOURCE_URL = 'https://www.sars.gov.za/tax-rates/income-tax/rates-of-tax-for-individuals/';

  const BUNDLED_RULES = {
    version: 1,
    updatedAt: '2026-02-25',
    sourceUrl: SARS_SOURCE_URL,
    years: [
      {
        taxYear: '2024', label: '1 March 2023 – 29 February 2024', effectiveFrom: '2023-03-01', publishedOn: '2023-02-22', sourceUrl: SARS_SOURCE_URL,
        brackets: [
          { upTo: 237100, rate: 0.18 }, { upTo: 370500, rate: 0.26 }, { upTo: 512800, rate: 0.31 },
          { upTo: 673000, rate: 0.36 }, { upTo: 857900, rate: 0.39 }, { upTo: 1817000, rate: 0.41 }, { upTo: null, rate: 0.45 }
        ],
        rebates: { primary: 17235, secondary: 9444, tertiary: 2997 },
        thresholds: { under65: 95750, age65to74: 141250, age75Plus: 157900 },
        vatRate: 0.15, corporateTaxRate: 0.27, uifEmployeeRate: 0.01, uifEmployerRate: 0.01, uifWageCapMonthly: 17712, sdlRate: 0.01, sdlMonthlyThreshold: 8716
      },
      {
        taxYear: '2025', label: '1 March 2024 – 28 February 2025', effectiveFrom: '2024-03-01', publishedOn: '2024-02-21', sourceUrl: SARS_SOURCE_URL,
        brackets: [
          { upTo: 237100, rate: 0.18 }, { upTo: 370500, rate: 0.26 }, { upTo: 512800, rate: 0.31 },
          { upTo: 673000, rate: 0.36 }, { upTo: 857900, rate: 0.39 }, { upTo: 1817000, rate: 0.41 }, { upTo: null, rate: 0.45 }
        ],
        rebates: { primary: 17235, secondary: 9444, tertiary: 3145 },
        thresholds: { under65: 95750, age65to74: 148217, age75Plus: 165689 },
        vatRate: 0.15, corporateTaxRate: 0.27, uifEmployeeRate: 0.01, uifEmployerRate: 0.01, uifWageCapMonthly: 17712, sdlRate: 0.01, sdlMonthlyThreshold: 8716
      },
      {
        taxYear: '2026', label: '1 March 2025 – 28 February 2026', effectiveFrom: '2025-03-01', publishedOn: '2025-03-12', sourceUrl: SARS_SOURCE_URL,
        brackets: [
          { upTo: 237100, rate: 0.18 }, { upTo: 370500, rate: 0.26 }, { upTo: 512800, rate: 0.31 },
          { upTo: 673000, rate: 0.36 }, { upTo: 857900, rate: 0.39 }, { upTo: 1817000, rate: 0.41 }, { upTo: null, rate: 0.45 }
        ],
        rebates: { primary: 17235, secondary: 9444, tertiary: 3145 },
        thresholds: { under65: 95750, age65to74: 148217, age75Plus: 165689 },
        vatRate: 0.15, corporateTaxRate: 0.27, uifEmployeeRate: 0.01, uifEmployerRate: 0.01, uifWageCapMonthly: 17712, sdlRate: 0.01, sdlMonthlyThreshold: 8716
      },
      {
        taxYear: '2027', label: '1 March 2026 – 28 February 2027', effectiveFrom: '2026-03-01', publishedOn: '2026-02-25', sourceUrl: SARS_SOURCE_URL,
        brackets: [
          { upTo: 245100, rate: 0.18 }, { upTo: 383100, rate: 0.26 }, { upTo: 530200, rate: 0.31 },
          { upTo: 695800, rate: 0.36 }, { upTo: 887000, rate: 0.39 }, { upTo: 1878600, rate: 0.41 }, { upTo: null, rate: 0.45 }
        ],
        rebates: { primary: 17820, secondary: 9765, tertiary: 3249 },
        thresholds: { under65: 99000, age65to74: 153250, age75Plus: 171300 },
        vatRate: 0.15, corporateTaxRate: 0.27, uifEmployeeRate: 0.01, uifEmployerRate: 0.01, uifWageCapMonthly: 17712, sdlRate: 0.01, sdlMonthlyThreshold: 8716
      }
    ]
  };

  const round2 = value => Math.round((value + Number.EPSILON) * 100) / 100;
  const money = value => `R ${Math.abs(value).toLocaleString('en-ZA', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
  const percent = (value, digits = 1) => `${(value * 100).toFixed(digits)}%`;
  const finite = value => typeof value === 'number' && Number.isFinite(value) && value >= 0;
  const ageLabels = { under65: 'Under 65', age65to74: '65 to 74', age75Plus: '75 and older' };

  const validateYear = year => {
    if (!year || typeof year !== 'object') return false;
    if (typeof year.taxYear !== 'string' || !year.taxYear.trim()) return false;
    if (typeof year.effectiveFrom !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(year.effectiveFrom)) return false;
    if (!Array.isArray(year.brackets) || year.brackets.length === 0) return false;
    if (!year.brackets.every(b => b && (b.upTo === null || finite(b.upTo)) && finite(b.rate))) return false;
    const r = year.rebates, t = year.thresholds;
    if (!r || !t || !finite(r.primary) || !finite(r.secondary) || !finite(r.tertiary)) return false;
    if (!finite(t.under65) || !finite(t.age65to74) || !finite(t.age75Plus)) return false;
    return finite(year.vatRate) && finite(year.corporateTaxRate) && finite(year.uifEmployeeRate)
      && finite(year.uifEmployerRate) && finite(year.uifWageCapMonthly) && finite(year.sdlRate) && finite(year.sdlMonthlyThreshold);
  };

  const validateRulesBundle = value => {
    if (!value || typeof value !== 'object') return null;
    if (!finite(value.version) || value.version < 1) return null;
    if (typeof value.updatedAt !== 'string' || !value.updatedAt.trim()) return null;
    if (!Array.isArray(value.years) || value.years.length === 0 || !value.years.every(validateYear)) return null;
    return {
      version: value.version,
      updatedAt: value.updatedAt,
      sourceUrl: typeof value.sourceUrl === 'string' && value.sourceUrl ? value.sourceUrl : SARS_SOURCE_URL,
      years: [...value.years].sort((a, b) => a.effectiveFrom.localeCompare(b.effectiveFrom))
    };
  };

  const mergeRulesBundles = (base, incoming) => {
    const byYear = new Map(base.years.map(year => [year.taxYear, year]));
    for (const year of incoming.years) byYear.set(year.taxYear, year);
    return {
      version: Math.max(base.version, incoming.version),
      updatedAt: incoming.version >= base.version ? incoming.updatedAt : base.updatedAt,
      sourceUrl: incoming.version >= base.version ? incoming.sourceUrl : base.sourceUrl,
      years: [...byYear.values()].sort((a, b) => a.effectiveFrom.localeCompare(b.effectiveFrom))
    };
  };

  const readStoredBundle = () => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? validateRulesBundle(JSON.parse(raw)) : null;
    } catch { return null; }
  };

  const writeStoredBundle = bundle => {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(bundle)); } catch { /* storage optional */ }
  };

  const loadBundledOrCached = () => {
    const stored = readStoredBundle();
    return stored && stored.version >= BUNDLED_RULES.version ? mergeRulesBundles(BUNDLED_RULES, stored) : BUNDLED_RULES;
  };

  const activeRulesForDate = (bundle, now = new Date()) => {
    const today = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
    const applicable = bundle.years.filter(year => year.effectiveFrom <= today);
    return applicable.length ? applicable[applicable.length - 1] : bundle.years[bundle.years.length - 1];
  };

  const rulesForYear = (bundle, taxYear) => bundle.years.find(y => y.taxYear === taxYear) || bundle.years[bundle.years.length - 1];

  const normalIncomeTax = (annualTaxable, rules) => {
    let income = Math.max(0, annualTaxable), lower = 0, tax = 0;
    for (const bracket of rules.brackets) {
      const slice = bracket.upTo === null ? income : Math.min(income, bracket.upTo) - lower;
      if (slice > 0) tax += slice * bracket.rate;
      if (bracket.upTo === null || income <= bracket.upTo) break;
      lower = bracket.upTo;
    }
    return round2(Math.max(0, tax));
  };

  const marginalRate = (annualTaxable, rules) =>
    (rules.brackets.find(entry => entry.upTo === null || annualTaxable <= entry.upTo) || rules.brackets[rules.brackets.length - 1]).rate;

  const rebateForAge = (ageGroup, rules) => {
    if (ageGroup === 'age75Plus') return round2(rules.rebates.primary + rules.rebates.secondary + rules.rebates.tertiary);
    if (ageGroup === 'age65to74') return round2(rules.rebates.primary + rules.rebates.secondary);
    return rules.rebates.primary;
  };

  const thresholdForAge = (ageGroup, rules) => rules.thresholds[ageGroup];

  const bracketBreakdown = (annualTaxable, rules) => {
    let income = Math.max(0, annualTaxable), lower = 0;
    const rows = [];
    for (const bracket of rules.brackets) {
      if (income <= lower) break;
      const taxablePortion = bracket.upTo === null ? income : Math.min(income, bracket.upTo) - lower;
      if (taxablePortion > 0) rows.push({
        label: bracket.upTo === null ? `Above ${lower.toLocaleString('en-ZA')}` : `${lower.toLocaleString('en-ZA')} – ${bracket.upTo.toLocaleString('en-ZA')}`,
        rate: bracket.rate, taxablePortion: round2(taxablePortion), tax: round2(taxablePortion * bracket.rate)
      });
      if (bracket.upTo === null) break;
      lower = bracket.upTo;
    }
    return rows;
  };

  const calculateIndividualEstimate = (inputs, rules) => {
    const grossIncome = Math.max(0, inputs.grossIncome);
    const deductions = Math.max(0, inputs.deductions);
    const taxableIncome = Math.max(0, grossIncome - deductions);
    const normalTaxBeforeRebates = normalIncomeTax(taxableIncome, rules);
    const rebate = rebateForAge(inputs.ageGroup, rules);
    const normalTax = Math.max(0, round2(normalTaxBeforeRebates - rebate));
    const payePaid = Math.max(0, inputs.payePaid);
    const provisionalPaid = Math.max(0, inputs.provisionalPaid);
    const totalCredits = round2(payePaid + provisionalPaid);
    const netDue = round2(normalTax - totalCredits);
    return {
      grossIncome, deductions, taxableIncome, normalTaxBeforeRebates, rebate, normalTax,
      payePaid, provisionalPaid, totalCredits, netDue,
      effectiveRate: grossIncome > 0 ? Math.max(0, netDue) / grossIncome : 0,
      marginalRate: marginalRate(taxableIncome, rules),
      belowThreshold: taxableIncome < thresholdForAge(inputs.ageGroup, rules),
      bracketRows: bracketBreakdown(taxableIncome, rules)
    };
  };

  const calculateCompanyEstimate = (inputs, rules) => {
    const taxableIncome = Math.max(0, inputs.taxableIncome);
    const normalTax = round2(taxableIncome * rules.corporateTaxRate);
    const taxCredits = Math.max(0, inputs.taxCredits);
    const netDue = round2(Math.max(0, normalTax - taxCredits));
    return { taxableIncome, rate: rules.corporateTaxRate, normalTax, taxCredits, netDue, effectiveRate: taxableIncome > 0 ? netDue / taxableIncome : 0 };
  };

  const calculateVatEstimate = (inputs, rules) => {
    const sales = Math.max(0, inputs.sales), rate = rules.vatRate;
    const outputVat = inputs.basis === 'inclusive' ? round2(sales - sales / (1 + rate)) : round2(sales);
    const exclusiveSales = inputs.basis === 'inclusive' ? round2(sales - outputVat) : round2(sales / rate);
    const inputVat = Math.max(0, inputs.inputVat);
    const zeroRatedSales = Math.max(0, inputs.zeroRatedSales);
    return {
      basis: inputs.basis,
      inclusiveSales: inputs.basis === 'inclusive' ? sales : round2(exclusiveSales + outputVat),
      exclusiveSales, outputVat, inputVat, zeroRatedSales,
      netDue: round2(outputVat - inputVat), rate
    };
  };

  const calculatePayrollEstimate = (inputs, rules) => {
    const monthlyGross = Math.max(0, inputs.monthlyGross);
    const monthsWorked = Math.max(1, Math.min(12, Math.round(inputs.monthsWorked || 12)));
    const annualTaxable = round2(monthlyGross * monthsWorked);
    const annualTax = Math.max(0, round2(normalIncomeTax(annualTaxable, rules) - rebateForAge(inputs.ageGroup, rules)));
    const monthlyPaye = round2(annualTax / monthsWorked);
    const cappedWage = Math.min(monthlyGross, rules.uifWageCapMonthly);
    const uifEmployee = round2(cappedWage * rules.uifEmployeeRate);
    const uifEmployer = round2(cappedWage * rules.uifEmployerRate);
    const sdlApplied = monthlyGross >= rules.sdlMonthlyThreshold;
    const sdl = round2(sdlApplied ? monthlyGross * rules.sdlRate : 0);
    return {
      monthlyGross, monthsWorked, annualTaxable, monthlyPaye, uifEmployee, uifEmployer, sdl,
      netPay: round2(Math.max(0, monthlyGross - monthlyPaye - uifEmployee)),
      wageCapApplied: monthlyGross > rules.uifWageCapMonthly, sdlApplied
    };
  };

  // --- UI ---
  const $ = id => document.getElementById(id);
  const params = new URLSearchParams(location.search);
  const modes = {
    individual: { label: 'Individual income tax', hint: 'IRP6 / personal tax estimate' },
    company: { label: 'Company income tax', hint: 'ITR14 / corporate rate' },
    vat: { label: 'VAT', hint: 'Output VAT, input VAT and net due' },
    payroll: { label: 'Payroll deductions', hint: 'Monthly PAYE, UIF and SDL' }
  };

  const state = {
    bundle: loadBundledOrCached(),
    mode: modes[params.get('mode')] ? params.get('mode') : 'individual',
    selectedYear: params.get('year') || '',
    manualYear: Boolean(params.get('year')),
    rulesMessage: 'Bundled SARS rules in use',
    individual: { grossIncome: 0, deductions: 0, ageGroup: 'under65', payePaid: 0, provisionalPaid: 0 },
    company: { taxableIncome: 0, taxCredits: 0 },
    vat: { basis: 'inclusive', sales: 0, inputVat: 0, zeroRatedSales: 0 },
    payroll: { monthlyGross: 0, monthsWorked: 12, ageGroup: 'under65' }
  };

  const el = (tag, className, text) => {
    const node = document.createElement(tag);
    if (className) node.className = className;
    if (text !== undefined) node.textContent = text;
    return node;
  };

  const setRow = (container, label, value, total = false) => {
    const row = el('div', total ? 'ob-row total' : 'ob-row');
    row.appendChild(el('span', '', label));
    row.appendChild(el('span', '', value));
    container.appendChild(row);
  };

  const numberField = (label, key, group, onChange, hint, full, placeholder = '0.00') => {
    const wrap = el('div', full ? 'ob-field full' : 'ob-field');
    const lab = el('label', '', label);
    const input = document.createElement('input');
    input.type = 'number'; input.inputMode = 'decimal'; input.min = '0'; input.step = '0.01';
    input.placeholder = placeholder; input.value = state[group][key] === 0 ? '' : String(state[group][key]);
    lab.appendChild(input);
    wrap.appendChild(lab);
    if (hint) wrap.appendChild(el('small', '', hint));
    input.addEventListener('input', () => {
      const value = Math.max(0, Number(input.value) || 0);
      state[group][key] = key === 'monthsWorked' ? Math.min(12, value) : value;
      if (onChange) onChange();
      renderResult();
    });
    return wrap;
  };

  const selectField = (label, key, group, options, hint, onChange) => {
    const wrap = el('div', 'ob-field');
    const lab = el('label', '', label);
    const select = document.createElement('select');
    for (const [value, text] of options) {
      const opt = document.createElement('option');
      opt.value = value; opt.textContent = text;
      select.appendChild(opt);
    }
    select.value = String(state[group][key]);
    lab.appendChild(select);
    wrap.appendChild(lab);
    if (hint) wrap.appendChild(el('small', '', hint));
    select.addEventListener('change', () => {
      state[group][key] = select.value;
      if (onChange) onChange();
      renderResult();
    });
    return wrap;
  };

  const ageOptions = Object.entries(ageLabels);

  function renderFields() {
    const wrap = $('ob-fields');
    wrap.replaceChildren();
    $('ob-mode-title').textContent = modes[state.mode].label;
    $('ob-mode-hint').textContent = modes[state.mode].hint;

    if (state.mode === 'individual') {
      wrap.appendChild(numberField('Gross income', 'grossIncome', 'individual', null, 'Total income before deductions'));
      wrap.appendChild(numberField('Allowable deductions', 'deductions', 'individual', null, 'Pension, medical and other allowable deductions'));
      wrap.appendChild(selectField('Age group', 'ageGroup', 'individual', ageOptions, 'Determines your primary and age rebates'));
      wrap.appendChild(numberField('PAYE already paid', 'payePaid', 'individual', null, 'From your IRP5 / IT3(a)'));
      wrap.appendChild(numberField('Provisional tax paid', 'provisionalPaid', 'individual', null, 'Payments already made to SARS', true));
    } else if (state.mode === 'company') {
      wrap.appendChild(numberField('Taxable income', 'taxableIncome', 'company', null, 'After deductible expenses, allowances and assessed losses'));
      wrap.appendChild(numberField('Tax credits', 'taxCredits', 'company', null, 'Foreign tax credits or other credits'));
    } else if (state.mode === 'vat') {
      wrap.appendChild(selectField('Sales amount basis', 'basis', 'vat', [['inclusive', 'VAT-inclusive sales total'], ['output', 'Output VAT already known']], null, renderFields));
      wrap.appendChild(numberField(state.vat.basis === 'inclusive' ? 'Standard-rated sales (VAT included)' : 'Output VAT charged', 'sales', 'vat'));
      wrap.appendChild(numberField('Deductible input VAT', 'inputVat', 'vat', null, 'VAT on qualifying purchases'));
      wrap.appendChild(numberField('Zero-rated / exempt sales', 'zeroRatedSales', 'vat', null, 'Included for record only — no VAT charged'));
    } else {
      wrap.appendChild(numberField('Monthly gross pay', 'monthlyGross', 'payroll'));
      wrap.appendChild(numberField('Months worked in tax year', 'monthsWorked', 'payroll', null, '1 to 12', false, '12'));
      wrap.appendChild(selectField('Employee age group', 'ageGroup', 'payroll', ageOptions, 'Used for the annual rebate in the PAYE estimate'));
    }
    renderResult();
  }

  function ruleNote(htmlParts) {
    const node = $('ob-rule-note');
    node.replaceChildren();
    for (const part of htmlParts) {
      if (typeof part === 'string') node.appendChild(document.createTextNode(part));
      else node.appendChild(part);
    }
  }

  const strong = text => el('strong', '', text);

  function renderResult() {
    const active = state.selectedYear ? rulesForYear(state.bundle, state.selectedYear) : activeRulesForDate(state.bundle);
    const rules = active;
    $('ob-year').textContent = `${rules.taxYear} SARS tax year`;
    $('ob-rules-status').textContent = `Rules v${state.bundle.version} · ${state.rulesMessage}`;
    const breakWrap = $('ob-brackets-wrap');
    const brackets = $('ob-brackets');
    brackets.replaceChildren();

    if (state.mode === 'individual') {
      const r = calculateIndividualEstimate(state.individual, rules);
      $('ob-result-label').textContent = r.netDue >= 0 ? 'Estimated income tax payable' : 'Estimated income tax refund';
      $('ob-result-value').textContent = money(Math.abs(r.netDue));
      $('ob-result-detail').textContent = `Taxable income ${money(r.taxableIncome)} · Marginal rate ${percent(r.marginalRate, 0)}`;
      const body = $('ob-breakdown');
      body.replaceChildren();
      setRow(body, 'Gross income', money(r.grossIncome));
      setRow(body, 'Less: allowable deductions', `-${money(r.deductions)}`);
      setRow(body, 'Taxable income', money(r.taxableIncome), true);
      setRow(body, 'Normal tax before rebates', money(r.normalTaxBeforeRebates));
      setRow(body, `Less: ${ageLabels[state.individual.ageGroup]} rebate`, `-${money(r.rebate)}`);
      setRow(body, 'Normal tax after rebates', money(r.normalTax), true);
      setRow(body, 'Less: PAYE paid', `-${money(r.payePaid)}`);
      setRow(body, 'Less: provisional tax paid', `-${money(r.provisionalPaid)}`);
      setRow(body, r.netDue >= 0 ? 'Estimated tax payable' : 'Estimated refund due', money(Math.abs(r.netDue)), true);
      setRow(body, 'Effective rate on gross income', percent(r.effectiveRate));

      if (r.bracketRows.length) {
        breakWrap.hidden = false;
        for (const row of r.bracketRows) {
          setRow(brackets, `${row.label} · ${percent(row.rate, 0)}`, `${money(row.taxablePortion)} → ${money(row.tax)}`);
        }
      } else breakWrap.hidden = true;

      ruleNote([`${rules.taxYear} tax year · Tax threshold for ${ageLabels[state.individual.ageGroup].toLowerCase()}: `, strong(money(thresholdForAge(state.individual.ageGroup, rules))), '.']);
    } else if (state.mode === 'company') {
      const r = calculateCompanyEstimate(state.company, rules);
      $('ob-result-label').textContent = 'Estimated company tax payable';
      $('ob-result-value').textContent = money(r.netDue);
      $('ob-result-detail').textContent = `Taxable income ${money(r.taxableIncome)} · Rate ${percent(r.rate, 0)}`;
      const body = $('ob-breakdown');
      body.replaceChildren();
      setRow(body, 'Taxable income', money(r.taxableIncome));
      setRow(body, `Normal tax at ${percent(r.rate, 0)}`, money(r.normalTax));
      setRow(body, 'Less: tax credits', `-${money(r.taxCredits)}`);
      setRow(body, 'Estimated tax payable', money(r.netDue), true);
      setRow(body, 'Effective rate on taxable income', percent(r.effectiveRate));
      breakWrap.hidden = true;
      ruleNote([`${rules.taxYear} tax year · Corporate income tax rate: `, strong(percent(r.rate, 0)), ' on taxable income.']);
    } else if (state.mode === 'vat') {
      const r = calculateVatEstimate(state.vat, rules);
      $('ob-result-label').textContent = r.netDue >= 0 ? 'Estimated VAT payable' : 'Estimated VAT refundable';
      $('ob-result-value').textContent = money(Math.abs(r.netDue));
      $('ob-result-detail').textContent = `Output VAT ${money(r.outputVat)} · Input VAT ${money(r.inputVat)}`;
      const body = $('ob-breakdown');
      body.replaceChildren();
      setRow(body, 'VAT-exclusive sales', money(r.exclusiveSales));
      setRow(body, `Output VAT at ${percent(r.rate, 0)}`, money(r.outputVat));
      setRow(body, 'Zero-rated / exempt sales', money(r.zeroRatedSales));
      setRow(body, 'Less: deductible input VAT', `-${money(r.inputVat)}`);
      setRow(body, r.netDue >= 0 ? 'Estimated VAT payable' : 'Estimated VAT refundable', money(Math.abs(r.netDue)), true);
      breakWrap.hidden = true;
      ruleNote([`${rules.taxYear} tax year · Standard VAT rate: `, strong(percent(r.rate, 0)), '. Only VAT-registered businesses may charge VAT.']);
    } else {
      const r = calculatePayrollEstimate(state.payroll, rules);
      $('ob-result-label').textContent = 'Estimated monthly net pay';
      $('ob-result-value').textContent = money(r.netPay);
      $('ob-result-detail').textContent = `PAYE ${money(r.monthlyPaye)} · UIF (employee) ${money(r.uifEmployee)}`;
      const body = $('ob-breakdown');
      body.replaceChildren();
      setRow(body, 'Monthly gross pay', money(r.monthlyGross));
      setRow(body, 'Estimated monthly PAYE', `-${money(r.monthlyPaye)}`);
      setRow(body, 'UIF — employee (1%)', `-${money(r.uifEmployee)}`);
      setRow(body, 'UIF — employer (1%, separate cost)', money(r.uifEmployer));
      setRow(body, 'SDL — employer (1%, if applicable)', money(r.sdl));
      setRow(body, 'Estimated monthly net pay', money(r.netPay), true);
      if (r.wageCapApplied) setRow(body, 'UIF wage cap applied', money(rules.uifWageCapMonthly));
      breakWrap.hidden = true;
      ruleNote([`${rules.taxYear} tax year · UIF wage cap `, strong(`${money(rules.uifWageCapMonthly)}/month`), ' · SDL applies from ', strong(`${money(rules.sdlMonthlyThreshold)}/month`), '.']);
    }
  }

  function renderYearSelect() {
    const select = $('ob-year-select');
    select.replaceChildren();
    for (const year of state.bundle.years) {
      const opt = document.createElement('option');
      opt.value = year.taxYear;
      opt.textContent = `Tax year ${year.taxYear}`;
      select.appendChild(opt);
    }
    const chosen = state.manualYear && state.selectedYear ? rulesForYear(state.bundle, state.selectedYear) : activeRulesForDate(state.bundle);
    select.value = chosen.taxYear;
    state.selectedYear = chosen.taxYear;
  }

  async function refreshRules(force = false) {
    const now = Date.now();
    if (!force) {
      try {
        const last = Number(localStorage.getItem(CHECK_KEY) || 0);
        if (last && now - last < CHECK_INTERVAL_MS) {
          state.rulesMessage = 'Up to date (checked today)';
          return;
        }
      } catch { /* storage optional */ }
    }
    const button = $('ob-refresh');
    button.disabled = true;
    button.textContent = 'REFRESHING…';
    try {
      const response = await fetch(RULES_URL, { cache: 'no-store' });
      if (!response.ok) throw new Error('Feed unavailable');
      const incoming = validateRulesBundle(await response.json());
      if (!incoming) throw new Error('Invalid rules feed');
      state.bundle = mergeRulesBundles(loadBundledOrCached(), incoming);
      writeStoredBundle(state.bundle);
      try { localStorage.setItem(CHECK_KEY, String(now)); } catch { /* storage optional */ }
      state.rulesMessage = `Updated ${state.bundle.updatedAt}`;
    } catch {
      state.bundle = loadBundledOrCached();
      state.rulesMessage = 'Using bundled SARS rules offline';
    } finally {
      button.disabled = false;
      button.textContent = 'REFRESH SARS RULES';
      renderYearSelect();
      renderResult();
    }
  }

  $('ob-tabs').addEventListener('click', event => {
    const button = event.target.closest('.ob-tab');
    if (!button) return;
    state.mode = button.dataset.mode;
    for (const tab of $('ob-tabs').querySelectorAll('.ob-tab')) {
      const active = tab === button;
      tab.classList.toggle('active', active);
      tab.setAttribute('aria-selected', String(active));
    }
    renderFields();
  });

  $('ob-year-select').addEventListener('change', event => {
    state.manualYear = true;
    state.selectedYear = event.target.value;
    renderResult();
  });

  $('ob-refresh').addEventListener('click', () => { void refreshRules(true); });

  const initialTab = $('ob-tabs').querySelector(`.ob-tab[data-mode="${state.mode}"]`);
  if (initialTab) {
    initialTab.classList.add('active');
    initialTab.setAttribute('aria-selected', 'true');
    for (const tab of $('ob-tabs').querySelectorAll('.ob-tab')) {
      if (tab !== initialTab) { tab.classList.remove('active'); tab.setAttribute('aria-selected', 'false'); }
    }
  }
  renderYearSelect();
  renderFields();
  void refreshRules(false);
})();

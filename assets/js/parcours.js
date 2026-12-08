// Keep links to sections of the original homepage working.
const technicalSections = new Set(['about', 'skills', 'experience', 'projects', 'education', 'contact', 'chatbot']);
const section = window.location.hash.slice(1);
if (technicalSections.has(section)) {
  window.location.replace(`technique.html#${section}`);
}

document.querySelector('#print-profile')?.addEventListener('click', () => window.print());

const guide = document.querySelector('#guide');
if (guide) initializeAssistant(guide);

function initializeAssistant(guide) {
  const transcript = guide.querySelector('.transcript');
  const questionInput = guide.querySelector('#question');
  const currency = new Intl.NumberFormat('fr-TN', { style: 'currency', currency: 'TND', maximumFractionDigits: 0 });
  const percentage = new Intl.NumberFormat('fr-FR', { style: 'percent', signDisplay: 'exceptZero', maximumFractionDigits: 1 });
  // Fictional observations for the public demonstration.
  const companies = [
    { name: 'Atlas', mai: 12800, juin: 15400 },
    { name: 'Horizon', mai: 9600, juin: 8800 }
  ];
  const pfeLink = { href: 'technique.html#chatbot', caption: 'Lire l’étude de cas B2M IT' };
  const evidence = { href: 'technique.html#captures-pfe', caption: 'Accéder aux captures Power BI' };
  const topics = [
    [/capture|preuve|livrable|tableau de bord/, 'Les captures illustrent les livrables Power BI du PFE. La fiche projet présente aussi le rôle de Wassim et les technologies associées au chatbot.', evidence],
    [/backend|architecture|api|interface|integration|streamlit|connect/, 'Wassim a créé le backend avec FastAPI. Il a travaillé sur l’interface avec Streamlit et Power Apps, et sur le suivi des indicateurs dans Power BI.', pfeLink],
    [/b2m|chatbot|conversation|pfe|stage.*ia/, 'Chez B2M IT, Wassim a développé un chatbot BI pour interroger les données métier en langage naturel. Il a également réalisé des tableaux de bord Power BI pour le suivi des KPI.', pfeLink],
    [/competence|technolog|stack|outil|langage|python|sql|power bi|looker studio/, 'Son parcours couvre la BI avec Power BI, Tableau et Looker Studio, le développement avec Python, SQL, FastAPI et Streamlit, et les pipelines ETL avec SSIS et Talend.', { href: 'technique.html#skills', caption: 'Voir les compétences' }],
    [/experience|freelance|stage|marmoteck|cuisina/, 'En plus de son PFE, Wassim a effectué un stage en ingénierie des données chez B2M IT et une mission freelance en BI pour le groupe MARMOTECK et CUISINA.', { href: 'technique.html#experience', caption: 'Voir les expériences' }],
    [/cv|contact|linkedin|recrut|email/, 'La fiche recruteur donne accès au CV et aux coordonnées de Wassim.', { href: 'recruteur.html', caption: 'Ouvrir la vue recruteur' }],
    [/projet|taxi|distrisys|bbt/, 'Ses projets couvrent notamment le système décisionnel Distrisys, l’analyse des trajets Yellow Taxi et un entrepôt de données pour BBT.', { href: 'technique.html#projects', caption: 'Voir les projets' }],
    [/formation|master|diplome|etude/, 'Wassim a suivi un master en systèmes d’information et ingénierie des connaissances à Nabeul, après une licence en informatique à Kélibia.', { href: 'technique.html#education', caption: 'Voir la formation' }]
  ];
  const salesTerms = /\b(ventes?|chiffre d.affaires|compare[rz]?|comparaison|evolution|demo|demonstration)\b/;
  const breakdownTerms = /\b(par societe|detail|repartition|chaque societe)\b/;
  let demoContext;

  function normalize(text) {
    return text.toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu, '');
  }

  function salesAnswer(question) {
    if (/\b(janvier|fevrier|mars|avril|juillet|aout|septembre|octobre|novembre|decembre|20\d{2})\b/.test(question)) {
      return { text: 'La démo contient les ventes de mai et juin sans année associée. Essaie « Compare les ventes de mai et juin ».' };
    }
    if (/\b(top|classement|benefice|marge|profit|quantite|region|ville)\b/.test(question)) {
      return { text: 'Le jeu de données permet de comparer le montant des ventes par mois et par société. Tu peux demander « Compare Atlas et Horizon en juin ».' };
    }

    const requestedCompanies = companies.filter(company => question.includes(company.name.toLowerCase()));
    const hasMay = /\bmai\b/.test(question);
    const hasJune = /\bjuin\b/.test(question);
    const asksComparison = /\b(compare[rz]?|comparaison|evolution)\b/.test(question);
    const months = hasMay && hasJune ? ['mai', 'juin']
      : hasMay ? ['mai']
      : hasJune ? ['juin']
      : asksComparison ? ['mai', 'juin']
      : demoContext?.months ?? ['mai', 'juin'];
    const breakdown = breakdownTerms.test(question);
    const allCompanies = /\b(total|toutes|ensemble)\b/.test(question);
    const scope = requestedCompanies.length ? requestedCompanies
      : breakdown || allCompanies ? companies
      : demoContext?.scope ?? companies;
    demoContext = { months, scope };

    const totals = Object.fromEntries(months.map(month => [month, scope.reduce((sum, company) => sum + company[month], 0)]));
    const label = scope.length === 1 ? scope[0].name : 'les deux sociétés';
    const text = months.length === 2
      ? `Entre mai et juin, les ventes pour ${label} passent de ${currency.format(totals.mai)} à ${currency.format(totals.juin)}, soit ${percentage.format((totals.juin - totals.mai) / totals.mai)}.`
      : `En ${months[0]}, les ventes pour ${label} atteignent ${currency.format(totals[months[0]])}.`;
    const rows = breakdown || requestedCompanies.length === 2 ? scope : [];
    return {
      text,
      table: { months, rows: [...rows, { name: scope.length === 1 ? label : 'Total', ...totals }] },
      followUp: rows.length ? undefined : 'Et par société ?'
    };
  }

  function buildTable({ months, rows }) {
    const container = document.createElement('div');
    container.className = 'table-scroll';
    const table = document.createElement('table');
    table.createCaption().textContent = 'Ventes de démonstration · données fictives';
    const header = table.createTHead().insertRow();
    for (const title of ['Société', ...months]) {
      const cell = document.createElement('th');
      cell.scope = 'col';
      cell.textContent = title;
      header.append(cell);
    }
    const body = table.createTBody();
    for (const row of rows) {
      const line = body.insertRow();
      const name = document.createElement('th');
      name.scope = 'row';
      name.textContent = row.name;
      line.append(name);
      for (const month of months) line.insertCell().textContent = currency.format(row[month]);
    }
    container.append(table);
    return container;
  }

  function addMessage(author, { text, link, table, followUp }) {
    const message = document.createElement('article');
    message.className = 'message';
    message.dataset.author = author;
    const label = document.createElement('strong');
    label.textContent = author === 'user' ? 'Toi' : 'Assistant portfolio';
    const content = document.createElement('p');
    content.textContent = text;
    message.append(label, content);
    if (link) {
      const anchor = document.createElement('a');
      anchor.href = link.href;
      anchor.textContent = link.caption;
      message.append(anchor);
    }
    if (table) message.append(buildTable(table));
    if (followUp) {
      const button = document.createElement('button');
      button.className = 'demo-follow-up';
      button.type = 'button';
      button.textContent = followUp;
      button.addEventListener('click', () => answer(followUp));
      message.append(button);
    }
    transcript.append(message);
    const offset = message.offsetTop;
    transcript.scrollTop = Math.min(offset, transcript.scrollHeight - transcript.clientHeight);
  }

  function answer(question) {
    const normalized = normalize(question);
    for (const button of transcript.querySelectorAll('.demo-follow-up:enabled')) button.disabled = true;
    addMessage('user', { text: question });
    const demoFollowUp = demoContext && (/\b(atlas|horizon|mai|juin)\b/.test(normalized) || breakdownTerms.test(normalized));
    if (salesTerms.test(normalized) || demoFollowUp) {
      addMessage('assistant', salesAnswer(normalized));
      return;
    }
    const match = topics.find(([pattern]) => pattern.test(normalized));
    if (match) {
      const [, text, link] = match;
      addMessage('assistant', { text, link });
    } else {
      addMessage('assistant', { text: 'Je peux te présenter le PFE, ses captures, les compétences de Wassim ou lancer la comparaison des ventes de mai et juin. Quel sujet t’intéresse ?' });
    }
  }

  for (const suggestion of guide.querySelectorAll('[data-question]')) {
    suggestion.addEventListener('click', () => answer(suggestion.dataset.question));
  }
  guide.querySelector('#question-form').addEventListener('submit', event => {
    event.preventDefault();
    const question = questionInput.value.trim();
    if (question) {
      answer(question);
      questionInput.value = '';
    }
  });
}

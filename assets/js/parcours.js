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

  const answers = [
    [/b2m|chatbot|conversation|fastapi|pfe/, 'Chez B2M IT, j’ai développé un chatbot BI pour interroger les données métier en langage naturel. J’ai créé le backend FastAPI, travaillé sur l’interface avec Streamlit et Power Apps, et réalisé des tableaux de bord Power BI.', 'technique.html#chatbot', 'Voir le projet B2M IT'],
    [/competence|technolog|stack|outil|langage|python|sql|power bi/, 'Mon parcours couvre la BI avec Power BI et Tableau, le développement avec Python, SQL, FastAPI et Streamlit, et les pipelines ETL avec SSIS et Talend.', 'technique.html#skills', 'Voir mes compétences'],
    [/experience|freelance|stage|marmoteck|cuisina/, 'En plus de mon PFE, j’ai effectué un stage en ingénierie des données chez B2M IT et une mission freelance en BI pour le groupe MARMOTECK et CUISINA.', 'technique.html#experience', 'Voir mes expériences'],
    [/cv|contact|linkedin|recrut|email/, 'La vue recruteur présente mon parcours et donne accès à mon CV et à mes coordonnées.', 'recruteur.html', 'Ouvrir la vue recruteur'],
    [/projet|taxi|distrisys|bbt/, 'Mes projets couvrent notamment le système décisionnel Distrisys, l’analyse des trajets Yellow Taxi et un entrepôt de données pour BBT.', 'technique.html#projects', 'Voir mes projets'],
    [/formation|master|diplome|etude/, 'J’ai suivi un master en systèmes d’information et ingénierie des connaissances à Nabeul, après une licence en informatique à Kélibia.', 'technique.html#education', 'Voir ma formation']
  ];

  function addMessage(author, message, href, caption) {
    const paragraph = document.createElement('p');
    paragraph.dataset.author = author;
    const label = document.createElement('strong');
    label.textContent = author === 'user' ? 'Toi' : 'Assistant';
    paragraph.append(label, message);
    if (href) {
      const link = document.createElement('a');
      link.href = href;
      link.textContent = caption;
      paragraph.append(document.createElement('br'), link);
    }
    transcript.append(paragraph);
    transcript.scrollTop = transcript.scrollHeight;
  }

  function answer(question) {
    const normalized = question.toLowerCase().normalize('NFD').replace(/\p{Diacritic}/gu, '');
    const match = answers.find(([pattern]) => pattern.test(normalized));
    addMessage('user', question);
    if (match) {
      addMessage('assistant', ...match.slice(1));
    } else {
      addMessage('assistant', 'Je peux te renseigner sur le chatbot B2M IT, mes compétences, mes projets ou mon parcours. Choisis une suggestion ou précise ta question.');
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

const menuToggle = document.getElementById('menuToggle');
const navLinks = document.getElementById('navLinks');

menuToggle.addEventListener('click', () => {
  const isOpen = navLinks.classList.toggle('open');
  menuToggle.setAttribute('aria-expanded', String(isOpen));
  menuToggle.setAttribute('aria-label', isOpen ? 'Cerrar menú' : 'Abrir menú');
});

navLinks.querySelectorAll('a').forEach((link) => {
  link.addEventListener('click', () => {
    navLinks.classList.remove('open');
    menuToggle.setAttribute('aria-expanded', 'false');
    menuToggle.setAttribute('aria-label', 'Abrir menú');
  });
});

// Vista previa local de las imágenes de evidencias.
document.querySelectorAll('.file-input').forEach((input) => {
  input.addEventListener('change', (event) => {
    const file = event.target.files[0];
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      alert('Por favor, selecciona un archivo de imagen.');
      event.target.value = '';
      return;
    }
    const preview = document.getElementById(input.dataset.preview);
    const reader = new FileReader();
    reader.addEventListener('load', () => {
      preview.src = reader.result;
      preview.style.display = 'block';
      preview.classList.add('preview-visible');
    });
    reader.readAsDataURL(file);
  });
});

// Año automático.
document.getElementById('year').textContent = new Date().getFullYear();

// Barra de progreso de lectura.
const readingProgress = document.getElementById('readingProgress');
function updateReadingProgress() {
  const scrollable = document.documentElement.scrollHeight - window.innerHeight;
  const progress = scrollable > 0 ? (window.scrollY / scrollable) * 100 : 0;
  readingProgress.style.width = `${progress}%`;
}
window.addEventListener('scroll', updateReadingProgress, { passive: true });
updateReadingProgress();

// Animaciones de entrada al desplazarse.
const revealElements = document.querySelectorAll(
  '.intro-grid, .benefit-card, .assertive-grid, .type-card, .compare-card, .challenge-grid, .evidence-card, .profile-grid, .reflection-grid, .quiz-panel, .section-heading'
);
revealElements.forEach((element) => element.classList.add('reveal'));

if ('IntersectionObserver' in window) {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add('revealed');
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.12 });
  revealElements.forEach((element) => revealObserver.observe(element));
} else {
  revealElements.forEach((element) => element.classList.add('revealed'));
}

// Resaltar en el menú la sección que está visible.
const sections = document.querySelectorAll('main section[id]');
const sectionObserver = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (!entry.isIntersecting) return;
    navLinks.querySelectorAll('a').forEach((link) => {
      link.classList.toggle('active', link.getAttribute('href') === `#${entry.target.id}`);
    });
  });
}, { rootMargin: '-35% 0px -55% 0px' });
sections.forEach((section) => sectionObserver.observe(section));

// Alternar entre tema claro y oscuro.
const themeToggle = document.getElementById('themeToggle');
themeToggle.addEventListener('click', () => {
  const isDark = document.body.classList.toggle('dark-theme');
  themeToggle.textContent = isDark ? '☀' : '☾';
  themeToggle.setAttribute('aria-label', isDark ? 'Activar modo claro' : 'Activar modo oscuro');
  themeToggle.title = isDark ? 'Activar modo claro' : 'Activar modo oscuro';
});

// Mini cuestionario interactivo.
const questions = [
  {
    question: '¿Qué caracteriza principalmente a la comunicación asertiva?',
    answers: ['Imponer siempre nuestra opinión.', 'Expresar ideas con claridad y respeto.', 'Evitar decir lo que pensamos.'],
    correct: 1,
    explanation: '¡Exacto! La asertividad permite expresarnos con claridad sin dejar de respetar a los demás.'
  },
  {
    question: '¿Cuál es un ejemplo de comunicación no verbal?',
    answers: ['Enviar un correo electrónico.', 'Explicar un tema en voz alta.', 'Asentir con la cabeza mientras escuchamos.'],
    correct: 2,
    explanation: '¡Muy bien! Los gestos, las posturas y las expresiones también transmiten mensajes.'
  },
  {
    question: '¿Qué actitud ayuda a resolver un conflicto en un equipo?',
    answers: ['Escuchar y buscar acuerdos.', 'Interrumpir para imponer una idea.', 'Ignorar el problema.'],
    correct: 0,
    explanation: '¡Correcto! Escuchar y dialogar ayuda a comprender el problema y encontrar soluciones.'
  },
  {
    question: '¿Por qué es importante comunicarse bien en el desarrollo de software?',
    answers: ['Porque elimina la necesidad de programar.', 'Porque permite comprender requisitos y colaborar.', 'Porque evita tener que hablar con los clientes.'],
    correct: 1,
    explanation: '¡Así es! Comprender requisitos y colaborar reduce errores y mejora el resultado del proyecto.'
  }
];

let currentQuestion = 0;
let score = 0;
let answered = false;

const questionText = document.getElementById('questionText');
const questionCounter = document.getElementById('questionCounter');
const quizScore = document.getElementById('quizScore');
const quizProgress = document.getElementById('quizProgress');
const quizOptions = document.getElementById('quizOptions');
const quizFeedback = document.getElementById('quizFeedback');
const nextQuestion = document.getElementById('nextQuestion');
const restartQuiz = document.getElementById('restartQuiz');

function renderQuestion() {
  const item = questions[currentQuestion];
  answered = false;
  questionCounter.textContent = `PREGUNTA ${String(currentQuestion + 1).padStart(2, '0')} / ${String(questions.length).padStart(2, '0')}`;
  quizScore.textContent = `PUNTOS: ${score}`;
  questionText.textContent = item.question;
  quizProgress.style.width = `${(currentQuestion / questions.length) * 100}%`;
  quizOptions.innerHTML = '';

  item.answers.forEach((answer, index) => {
    const button = document.createElement('button');
    button.className = 'quiz-option';
    button.type = 'button';
    button.textContent = answer;
    button.addEventListener('click', () => chooseAnswer(index, button));
    quizOptions.appendChild(button);
  });

  quizFeedback.textContent = 'Selecciona una respuesta para continuar.';
  quizFeedback.className = 'quiz-feedback';
  nextQuestion.disabled = true;
  nextQuestion.textContent = currentQuestion === questions.length - 1 ? 'Ver resultado →' : 'Siguiente pregunta →';
}

function chooseAnswer(index, selectedButton) {
  if (answered) return;
  answered = true;
  const item = questions[currentQuestion];
  const options = [...quizOptions.querySelectorAll('.quiz-option')];
  options.forEach((button) => button.disabled = true);

  if (index === item.correct) {
    score++;
    selectedButton.classList.add('correct');
    quizFeedback.textContent = item.explanation;
    quizFeedback.classList.add('feedback-correct');
  } else {
    selectedButton.classList.add('incorrect');
    options[item.correct].classList.add('correct');
    quizFeedback.textContent = `Casi. ${item.explanation}`;
    quizFeedback.classList.add('feedback-wrong');
  }

  quizScore.textContent = `PUNTOS: ${score}`;
  quizProgress.style.width = `${((currentQuestion + 1) / questions.length) * 100}%`;
  nextQuestion.disabled = false;
}

nextQuestion.addEventListener('click', () => {
  if (!answered) return;
  if (currentQuestion < questions.length - 1) {
    currentQuestion++;
    renderQuestion();
  } else {
    showQuizResult();
  }
});

function showQuizResult() {
  const message = score === 4
    ? '¡Excelente! Dominas muy bien los conceptos de comunicación.'
    : score >= 2
      ? '¡Buen trabajo! Repasa las secciones y vuelve a intentarlo para mejorar.'
      : '¡Este es el comienzo! Vuelve a explorar el contenido y prueba otra vez.';
  questionCounter.textContent = 'RETO COMPLETADO';
  quizScore.textContent = `RESULTADO: ${score} / ${questions.length}`;
  quizProgress.style.width = '100%';
  questionText.textContent = `¡Obtuviste ${score} de ${questions.length} puntos!`;
  quizOptions.innerHTML = `<div class="quiz-result-icon">${score === 4 ? '✦' : '✳'}</div>`;
  quizFeedback.textContent = message;
  quizFeedback.className = 'quiz-feedback feedback-correct';
  nextQuestion.disabled = true;
  nextQuestion.textContent = 'Reto terminado';
}

restartQuiz.addEventListener('click', () => {
  currentQuestion = 0;
  score = 0;
  renderQuestion();
});

renderQuestion();

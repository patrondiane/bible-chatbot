
// 1. Les mots associés à chaque émotion
const emotions = {
  tristesse: [
    "triste", "tristes", "pleure", "pleurer",
    "malheureux", "malheureuse", "chagrin",
    "tristesse", "désespéré", "désespérée"
  ],
  peur: [
    "peur", "effrayé", "effrayée",
    "angoissé", "angoissée", "inquiet", "inquiète",
    "terrifié", "terrifiée"
  ],
  solitude: [
    "seul", "seule", "seuls", "seules",
    "abandonné", "abandonnée", "isolé", "isolée",
    "délaissé", "délaissée"
  ],
  joie: [
    "heureux", "heureuse", "content", "contente",
    "reconnaissant", "reconnaissante", "joyeux", "joyeuse", "joie"
  ],
  colère: [
    "colère", "furieux", "furieuse", "énervé", "énervée",
    "irrité", "irritée", "injustice"
  ],
  pardon: [
    "pardonner", "pardon", "blessé", "blessée",
    "offensé", "offensée", "trahi", "trahie"
  ],
  foi: [
    "foi", "croire", "prier", "prière"
  ]
};

// 2. Les versets associés aux émotions
const versets = {
  tristesse: {
    reference: "Psaume 34:19",
    texte: "L'Éternel est près de ceux qui ont le cœur brisé.",
    reflexion: "Tu n'as pas besoin de cacher ta tristesse. Tu peux venir devant Dieu avec ce que tu ressens. La douleur que tu traverses mérite d'être accueillie avec douceur."
  },
  peur: {
    reference: "Ésaïe 41:10",
    texte: "Ne crains rien, car je suis avec toi.",
    reflexion: "L'avenir peut sembler incertain. Ce verset t'invite à ne pas porter seule toutes tes inquiétudes et à avancer un jour après l'autre."
  },
  solitude: {
    reference: "Matthieu 28:20",
    texte: "Je suis avec vous tous les jours, jusqu'à la fin du monde.",
    reflexion: "Même lorsque tu as l'impression d'être seule, tu peux trouver du réconfort dans cette promesse de présence."
  },
  joie: {
    reference: "Philippiens 4:4",
    texte: "Réjouissez-vous toujours dans le Seigneur.",
    reflexion: "Prends le temps de reconnaître ce qui te donne de la joie et d'exprimer ta reconnaissance."
  },
  colère: {
    reference: "Jacques 1:19",
    texte: "Que tout homme soit prompt à écouter, lent à parler, lent à se mettre en colère.",
    reflexion: "Ta colère peut signaler une blessure ou une injustice. Prends un moment pour comprendre ce que tu ressens avant de réagir."
  },
  pardon: {
    reference: "Colossiens 3:13",
    texte: "Pardonnez-vous réciproquement.",
    reflexion: "Le pardon peut être un chemin difficile. Il ne signifie pas nier la blessure ni accepter de subir à nouveau ce qui t'a fait du mal."
  },
  foi: {
    reference: "Romains 10:17",
    texte: "La foi vient de ce qu'on entend, et ce qu'on entend vient de la parole de Christ.",
    reflexion: "La foi grandit pas à pas. Un court temps de lecture et de prière chaque jour peut déjà t'aider à avancer."
  }
};

// Messages de détresse : vérifiés avant toute émotion
const expressionsDetresse = [
  /(^|[^a-zà-ÿ])(mourir|suicide|suicider|suicidaire)([^a-zà-ÿ]|$)/,
  /(me|m')\s*(tuer|suicide)/,
  /en finir/,
  /(plus|pas) envie de vivre/,
  /me (faire du mal|blesser)/
];

function normaliser(message) {
  return message.toLocaleLowerCase("fr").replace(/’/g, "'");
}

function detecterDetresse(message) {
  const texte = normaliser(message);
  return expressionsDetresse.some(expression => expression.test(texte));
}

// Vrai si le mot est précédé d'une négation ("pas triste", "ne ... plus heureuse")
function estNie(avant) {
  const intensifs = "(?:(?:très|trop|vraiment|du tout|si)\\s+)*";
  const pas = new RegExp(`(^|[^a-zà-ÿ])pas\\s+(?:de\\s+|d')?${intensifs}$`);
  const autre = new RegExp(`(^|[^a-zà-ÿ])(ne\\s|n')[^.,;!?]*(plus|jamais|aucune?)\\s+(?:de\\s+|d')?${intensifs}$`);
  return pas.test(avant) || autre.test(avant);
}

// 3. Identifier les émotions présentes dans un message
function identifierEmotion(message) {
  const texte = normaliser(message);
  const emotionsDetectees = [];

  for (const [emotion, mots] of Object.entries(emotions)) {
    const motTrouve = mots.some(mot => {
      const echappe = mot.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const expression = new RegExp(
        `(^|[^a-zà-ÿ])(${echappe})(?=[^a-zà-ÿ]|$)`,
        "g"
      );
      return [...texte.matchAll(expression)].some(
        trouve => !estNie(texte.slice(0, trouve.index + trouve[1].length))
      );
    });

    if (motTrouve) {
      emotionsDetectees.push(emotion);
    }
  }

  return emotionsDetectees;
}

// 4. Préparer une réponse à partir du message
function genererReponse(message) {
  if (detecterDetresse(message)) {
    return {
      urgence: true,
      emotions: [],
      introduction: "Ce que tu vis semble très lourd, et tu n'as pas à rester seule avec ça. Appelle maintenant le 3114 (prévention du suicide, gratuit, 24 h/24). Si tu es en danger immédiat, appelle le 112 ou le 15. Si tu le peux, préviens aussi une personne de confiance et demande-lui de rester avec toi.",
      verset: null
    };
  }

  const emotionsDetectees = identifierEmotion(message);

  if (emotionsDetectees.length === 0) {
    return {
      emotions: [],
      introduction: "Merci d'avoir partagé cela. Je suis là pour t'accompagner dans ta réflexion.",
      verset: null
    };
  }

  const emotion = emotionsDetectees[0];
  return {
    emotions: emotionsDetectees,
    introduction: "Merci de me confier ce que tu ressens. Prenons un instant pour méditer cette parole.",
    verset: versets[emotion]
  };
}

// 5. Récupérer les éléments de la page
const input = document.getElementById("messageInput");
const sendButton = document.getElementById("sendButton");
const messagesContainer = document.getElementById("messages");
const welcome = document.getElementById("welcome");

// 6. Afficher un message dans la conversation
function afficherMessage(contenu, type) {
  const message = document.createElement("div");
  message.className = `message ${type}`;

  const label = document.createElement("span");
  label.className = "message-label";
  label.textContent = type === "user" ? "Toi" : "Parole & Paix";

  const bubble = document.createElement("div");
  bubble.className = "message-bubble";
  bubble.textContent = contenu;

  message.appendChild(label);
  message.appendChild(bubble);
  messagesContainer.appendChild(message);

  return message;
}

// 7. Afficher la réponse biblique
function afficherReponse(resultat) {
  const message = document.createElement("div");
  message.className = "message bot";

  const label = document.createElement("span");
  label.className = "message-label";
  label.textContent = "Parole & Paix";

  const bubble = document.createElement("div");
  bubble.className = "message-bubble";
  bubble.textContent = resultat.introduction;
  message.appendChild(label);
  message.appendChild(bubble);

  if (resultat.emotions.length > 0) {
    const emotion = document.createElement("div");
    emotion.className = "message-label";
    emotion.textContent = "Émotion(s) identifiée(s) : " + resultat.emotions.join(", ");
    message.appendChild(emotion);
  }

  if (resultat.verset) {
    const card = document.createElement("div");
    card.className = "verse-card";

    const reference = document.createElement("div");
    reference.className = "verse-reference";
    reference.textContent = resultat.verset.reference;

    const texte = document.createElement("p");
    texte.className = "verse-text";
    texte.textContent = "« " + resultat.verset.texte + " »";

    const reflexion = document.createElement("p");
    reflexion.className = "reflection";
    reflexion.textContent = resultat.verset.reflexion;

    card.append(reference, texte, reflexion);
    message.appendChild(card);
  } else if (!resultat.urgence) {
    const aide = document.createElement("div");
    aide.className = "message-bubble";
    aide.textContent = "Peux-tu m'en dire un peu plus sur ce que tu traverses ? Je pourrai ainsi rechercher un thème biblique plus adapté.";
    message.appendChild(aide);
  }

  messagesContainer.appendChild(message);
  message.scrollIntoView({ behavior: "smooth", block: "end" });
}

// 8. Envoyer un message
function envoyerMessage(texte = input.value) {
  const message = texte.trim();

  if (!message) return;

  welcome.style.display = "none";

  afficherMessage(message, "user");
  input.value = "";
  input.style.height = "auto";

  const resultat = genererReponse(message);

  setTimeout(() => {
    afficherReponse(resultat);
  }, 350);
}

// 9. Événements
sendButton.addEventListener("click", () => envoyerMessage());

input.addEventListener("keydown", event => {
  if (event.key === "Enter" && !event.shiftKey) {
    event.preventDefault();
    envoyerMessage();
  }
});

input.addEventListener("input", () => {
  input.style.height = "auto";
  input.style.height = Math.min(input.scrollHeight, 120) + "px";
});

// 10. Les cartes de suggestions
document.querySelectorAll(".suggestion-card").forEach(card => {
  card.addEventListener("click", () => {
    envoyerMessage(card.dataset.message);
  });
});

// 11. Nouvelle conversation
document.getElementById("newChat").addEventListener("click", () => {
  messagesContainer.innerHTML = "";
  welcome.style.display = "block";
  input.value = "";
});

// 12. Effacer la conversation
document.getElementById("clearChat").addEventListener("click", () => {
  messagesContainer.innerHTML = "";
  welcome.style.display = "block";
});

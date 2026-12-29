import streamlit as st

# --------------------------------
# 1. CONFIGURATION DE L'APPLICATION
# --------------------------------

st.set_page_config(
    page_title="Parole & Paix",
    page_icon="🌿",
    layout="centered"
)

# --------------------------------
# 2. IDENTIFICATION DES ÉMOTIONS
# --------------------------------

emotions = {
    "tristesse": [
        "triste", "tristes", "pleure", "pleurer",
        "malheureux", "malheureuse", "chagrin",
        "désespéré", "désespérée"
    ],
    "peur": [
        "peur", "effrayé", "effrayée",
        "angoissé", "angoissée", "inquiet", "inquiète"
    ],
    "solitude": [
        "seul", "seule", "abandonné", "abandonnée",
        "isolé", "isolée"
    ],
    "joie": [
        "heureux", "heureuse", "content", "contente",
        "reconnaissant", "reconnaissante", "joie"
    ],
    "colère": [
        "colère", "furieux", "furieuse",
        "énervé", "énervée", "injustice"
    ],
    "pardon": [
        "pardonner", "pardon", "blessé", "blessée",
        "offensé", "offensée"
    ]
}

versets_par_emotion = {
    "tristesse": {
        "reference": "Psaume 34:18",
        "texte": "L'Éternel est près de ceux qui ont le cœur brisé."
    },
    "peur": {
        "reference": "Ésaïe 41:10",
        "texte": "Ne crains rien, car je suis avec toi."
    },
    "solitude": {
        "reference": "Matthieu 28:20",
        "texte": "Je suis avec vous tous les jours, jusqu'à la fin du monde."
    },
    "joie": {
        "reference": "Philippiens 4:4",
        "texte": "Réjouissez-vous toujours dans le Seigneur."
    },
    "colère": {
        "reference": "Jacques 1:19",
        "texte": "Que tout homme soit prompt à écouter, lent à parler, lent à se mettre en colère."
    },
    "pardon": {
        "reference": "Colossiens 3:13",
        "texte": "Pardonnez-vous réciproquement."
    }
}

def identifier_emotion(message):
    message = message.lower()
    emotions_detectees = []

    for emotion, mots in emotions.items():
        for mot in mots:
            if mot in message:
                emotions_detectees.append(emotion)
                break

    return emotions_detectees


def proposer_verset(message):
    emotions_detectees = identifier_emotion(message)

    for emotion in emotions_detectees:
        if emotion in versets_par_emotion:
            return emotion, versets_par_emotion[emotion]

    return None, None


# --------------------------------
# 3. DESIGN DE L'APPLICATION
# --------------------------------

st.markdown("""
<style>
.stApp {
    background-color: #F7F5EF;
}

.block-container {
    max-width: 760px;
    padding-top: 3rem;
}

h1, h2, h3 {
    color: #344C40;
}

.subtitle {
    color: #777D70;
    text-align: center;
    font-size: 16px;
}

.verse-card {
    background-color: #FFFFFF;
    border-left: 4px solid #A4AE8C;
    border-radius: 12px;
    padding: 25px;
    margin: 15px 0;
    box-shadow: 0 3px 12px rgba(0,0,0,0.04);
}

.verse-text {
    color: #344C40;
    font-family: Georgia, serif;
    font-size: 21px;
    line-height: 1.6;
}

.verse-reference {
    color: #9B8050;
    font-weight: bold;
    margin-top: 15px;
}

.welcome {
    text-align: center;
    background: #EAEDE3;
    padding: 25px;
    border-radius: 16px;
    margin: 25px 0;
}
</style>
""", unsafe_allow_html=True)


# --------------------------------
# 4. EN-TÊTE
# --------------------------------

st.markdown(
    "<h1 style='text-align:center;'>🌿 Parole & Paix</h1>",
    unsafe_allow_html=True
)

st.markdown(
    "<p class='subtitle'>Un espace pour déposer ses émotions "
    "et retrouver du réconfort dans la Parole.</p>",
    unsafe_allow_html=True
)

st.markdown("""
<div class="welcome">
    <h3>Bienvenue, prends un instant pour toi.</h3>
    <p>Comment te sens-tu aujourd'hui ?</p>
    <p>Tu peux écrire librement ce que tu as sur le cœur.</p>
</div>
""", unsafe_allow_html=True)


# --------------------------------
# 5. CONVERSATION
# --------------------------------

if "messages" not in st.session_state:
    st.session_state.messages = []

for message in st.session_state.messages:
    with st.chat_message(message["role"]):
        st.markdown(message["content"])

        if "verse" in message:
            st.markdown(
                f"""
                <div class="verse-card">
                    <div class="verse-text">
                        « {message['verse']['texte']} »
                    </div>
                    <div class="verse-reference">
                        {message['verse']['reference']}
                    </div>
                </div>
                """,
                unsafe_allow_html=True
            )


message_utilisateur = st.chat_input(
    "Écris ce que tu ressens..."
)

if message_utilisateur:

    st.session_state.messages.append({
        "role": "user",
        "content": message_utilisateur
    })

    emotion, verset = proposer_verset(message_utilisateur)

    if verset:
        reponse = (
            f"Je détecte peut-être une émotion de **{emotion}** "
            "dans ton message. Voici un passage biblique "
            "qui peut t'accompagner dans ce moment."
        )
    else:
        reponse = (
            "Merci de partager ce que tu ressens. "
            "Je n'ai pas encore trouvé de verset correspondant "
            "à ton message. Tu peux essayer de préciser "
            "ce que tu ressens."
        )

    assistant_message = {
        "role": "assistant",
        "content": reponse
    }

    if verset:
        assistant_message["verse"] = verset

    st.session_state.messages.append(assistant_message)

    st.rerun()

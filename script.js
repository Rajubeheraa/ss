const state = {
    userType: null, // 'single' or 'mingle'
    gender: null,   // 'boy' or 'girl' (user's gender)
    targetGender: null, // 'girl' or 'boy' (who they are looking for)
    quizIndex: 0,
    answers: [],
    matchName: "Valentine",
    chatStage: 0
};

// Data for quizzes
const quizzes = {
    boy: [ // User is Boy -> Looking for Girl
        {
            q: "What's your ideal height?",
            options: ["Shorter than me (Pocket size) 🥺", "Tall Queen 👑", "Same height is perfect 💫"]
        },
        {
            q: "Hair preference?",
            options: ["Long & flowing 💇‍♀️", "Short & cute 🎀", "Messy bun vibes ✨"]
        },
        {
            q: "Pick a personality type:",
            options: ["Sweet & Shy 👉👈", "Crazy but Loyal 🤪", "Mysterious & Cool 😈", "Bubbly & Funny 😂"]
        },
        {
            q: "Ideal date spot?",
            options: ["Cozy Movie Night 🍿", "Fancy Dinner 🍷", "Beach Walk 🏖️", "Theme Park Adventure 🎢"]
        }
    ],
    girl: [ // User is Girl -> Looking for Boy
        {
            q: "Height preference?",
            options: ["Tall Dark & Handsome 🦒", "Short King 👑", "Don't care, just love me 🥺"]
        },
        {
            q: "Beard or Clean Shaven?",
            options: ["Beard (Masculine) 🧔", "Clean Shaven (Soft boy) 👶", "Stubble is hot 🔥"]
        },
        {
            q: "Pick a personality type:",
            options: ["Protective & Gentle 🛡️", "Funny & Golden Retriever energy 🐕", "Dark & Brooding 🖤", "Smart & Ambitious 🤓"]
        },
        {
            q: "Ideal First Gift?",
            options: ["Flowers & Chocolates 🌹", "Written Letter 💌", "Something Handmade 🎨", "Surprise Trip ✈️"]
        }
    ]
};

// Chat Scenarios
const chatFlows = {
    toGirl: [ // Boy talking to Girl Match
        {
            text: "Hi there... Cupid told me you were looking for someone special? 👀",
            options: [
                { text: "Yeah, and I think I found her! 😍", reaction: "Aww stop, you're making me blush! 🙈💖" },
                { text: "Maybe... prove you're real first 😉", reaction: "Oh, playing hard to get? I like that challenge 😏✨" }
            ]
        },
        {
            text: "So... if we were on a date right now, what would we be doing? 🤔",
            options: [
                { text: "Holding hands and staring at the stars ✨", reaction: "That sounds like a dream... I love stargazing 🌌💕" },
                { text: "Eating all the food on the menu 🍕", reaction: "Haha! I hope you're sharing! 🍟😋" }
            ]
        },
        {
            text: "Do you believe in love at first sight? Or should I walk by again? 😉",
            options: [
                { text: "One more time just to be sure... 😏", reaction: "Haha, deal! *struts past you cutely* 💃✨" },
                { text: "I definitely do now 💖", reaction: "You're too sweet! My heart is racing... 💓" }
            ]
        },
        {
            text: "I have to go now... but will you be my Valentine? 🥺👉👈",
            options: [
                { text: "Yes! A thousand times yes! 💖", reaction: "Yay! Can't wait for our future dates! 🥰💋" },
                { text: "Only if you promise to bring chocolates 🍫", reaction: "Deal! All the chocolates for you! 🍫💝" }
            ]
        }
    ],
    toBoy: [ // Girl talking to Boy Match
        {
            text: "Hey beautiful... somebody said you were looking for a Valentine? 😉",
            options: [
                { text: "Definitely, if it's you! 😍", reaction: "Smooth! I like a confident girl 😉💙" },
                { text: "Maybe... who's asking? 👀", reaction: "Just your future boyfriend, no big deal 😌✨" }
            ]
        },
        {
            text: "Quick question: Big spoon or little spoon? 🥄",
            options: [
                { text: "Big spoon, I got you covered 💪", reaction: "Perfect. I love feeling safe in your arms 🥺💕" },
                { text: "I secretly like being little spoon sometimes 🤫", reaction: "Aww! I'll hold you tight then! 🤗💙" }
            ]
        },
        {
            text: "If I stole your hoodie, would I ever have to give it back? 😈",
            options: [
                { text: "It's yours now. Everything I have is yours 💖", reaction: "Omg marry me already! 💍🙈" },
                { text: "Only if I can come get it... 😉", reaction: "Good luck catching me! 🏃‍♂️💨 (I want you to catch me)" }
            ]
        },
        {
            text: "This was fun... Happy Valentine's Day beautiful. Do I get a goodnight text? 🌙",
            options: [
                { text: "Every night from now on 💙", reaction: "You better! Sweet dreams my love ✨💋" },
                { text: "I'll call you instead 📞", reaction: "Even better. I want to hear your voice 🥰" }
            ]
        }
    ]
};

// --- DOM Elements ---
const screens = document.querySelectorAll('.screen');
const progressBar = document.getElementById('progress-bar');
const quizContainer = document.getElementById('quiz-options');
const quizTitle = document.getElementById('quiz-question');
const chatBox = document.getElementById('chat-box');
const chatMessages = document.getElementById('chat-messages');
const chatOptions = document.getElementById('chat-options');
const matchImage = document.getElementById('match-image');
const matchName = document.getElementById('match-name');
const matchTitle = document.getElementById('match-title');

// --- Navigation ---
function goToScreen(id) {
    screens.forEach(s => s.classList.add('hidden'));
    document.getElementById(id).classList.remove('hidden');
    document.getElementById(id).classList.add('active');
}

function handleSetup(type) {
    state.userType = type;
    if (type === 'mingle') {
        goToScreen('mingle-screen');
    } else {
        goToScreen('gender-screen');
    }
}

function startQuiz(userGender) {
    state.gender = userGender;
    // If user is Boy, he looks for Girl. If Girl, looks for Boy.
    state.targetGender = userGender === 'boy' ? 'girl' : 'boy';
    // Match name set in showResult now

    goToScreen('quiz-screen');
    renderQuestion();
}

// --- Quiz Logic ---
function renderQuestion() {
    const data = quizzes[state.gender][state.quizIndex];
    if (!data) {
        finishQuiz();
        return;
    }

    // Update Progress
    const progress = ((state.quizIndex) / quizzes[state.gender].length) * 100;
    progressBar.style.width = `${progress}%`;

    quizTitle.innerText = data.q;
    quizContainer.innerHTML = '';

    data.options.forEach(opt => {
        const btn = document.createElement('button');
        btn.className = 'option-btn';
        btn.innerText = opt;
        btn.onclick = () => {
            state.answers.push(opt);
            nextQuestion();
        };
        quizContainer.appendChild(btn);
    });
}

function nextQuestion() {
    state.quizIndex++;
    if (state.quizIndex < quizzes[state.gender].length) {
        renderQuestion();
    } else {
        finishQuiz();
    }
}

function finishQuiz() {
    progressBar.style.width = '100%';
    goToScreen('loading-screen');

    // Simulate thinking/searching
    setTimeout(() => {
        showResult();
    }, 2500);
}

// --- Results & Chat ---
function showResult() {
    // Set Image based on target gender
    // In a real app, we might select different images based on answers.
    // For now, we use the assets we generated.
    if (state.targetGender === 'girl') {
        matchImage.src = 'assets/girl.png';
        matchName.innerText = "Sophia 🌸";
        matchName.style.color = "#ff4d6d";
        matchTitle.innerText = "I’m your virtual girlfriend for today 💖";
        matchTitle.style.color = "#ff4d6d";
    } else {
        matchImage.src = 'assets/boy.png'; // Assuming you generate a boy image too
        matchName.innerText = "Liam 💙";
        matchName.style.color = "#4cc9f0";
        matchTitle.innerText = "I’m your virtual boyfriend for today 💙";
        matchTitle.style.color = "#4cc9f0";
    }

    goToScreen('result-screen');
    startChat();
}

function startChat() {
    state.chatStage = 0;
    chatMessages.innerHTML = '';
    chatOptions.innerHTML = '';

    // Initial delay for realism
    setTimeout(() => {
        nextChatStep();
    }, 1000);
}

function nextChatStep() {
    const flow = state.targetGender === 'girl' ? chatFlows.toGirl : chatFlows.toBoy;

    if (state.chatStage >= flow.length) {
        // End of chat
        addMessage("partner", "Next Valentine’s Day… I hope someone real chooses you. But for now, I'm here. 💖");
        document.getElementById('restart-btn').classList.remove('hidden');
        return;
    }

    const step = flow[state.chatStage];

    // Typo animation simulation? Just delay.
    addMessage("partner", step.text);

    // Show options
    chatOptions.innerHTML = '';

    step.options.forEach(opt => {
        const btn = document.createElement('button');
        btn.className = 'chat-btn';
        btn.innerText = opt.text;
        btn.onclick = () => {
            handleChatReply(opt, flow);
        };
        chatOptions.appendChild(btn);
    });
}

function handleChatReply(option, flow) {
    // 1. Add user message
    addMessage("user", option.text);
    chatOptions.innerHTML = ''; // prevent double click

    // 2. Wait, then partner reacts
    setTimeout(() => {
        addMessage("partner", option.reaction);

        // 3. Move to next stage
        state.chatStage++;
        setTimeout(nextChatStep, 1500);
    }, 800);
}

function addMessage(sender, text) {
    const div = document.createElement('div');
    div.className = `msg msg-${sender}`;
    div.innerText = text;
    chatMessages.appendChild(div);
    chatMessages.scrollTop = chatMessages.scrollHeight; // Auto scroll
}

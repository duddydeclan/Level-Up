/* Level Up content. © 2026 Declan Duddy. All rights reserved.
   Everything pupils see lives in this file, so new worlds are added here, not in the engine.
   Quiz format: { q, pic, a: right answer, w: [wrong answers, easiest first], hint, spicy }
   Chilled shows 2 options, normal 3, spicy 4. Questions marked spicy only appear on spicy. */

window.LU_CONTENT = {
  version: 1,

  /* Levels unlock in order. A level is cleared, and the next one opens, after this many missions.
     Change to 3 to make pupils finish every mission before moving on. */
  rules: { missionsToClear: 2 },

  characters: [
    { id: "robot", emoji: "🤖", name: "Robo" },
    { id: "fox", emoji: "🦊", name: "Fox" },
    { id: "alien", emoji: "👽", name: "Zork" },
    { id: "dragon", emoji: "🐉", name: "Blaze" },
    { id: "cat", emoji: "🐱", name: "Pixel" },
    { id: "lion", emoji: "🦁", name: "Leo" },
    { id: "frog", emoji: "🐸", name: "Hops" },
    { id: "panda", emoji: "🐼", name: "Bamboo" },
    { id: "shark", emoji: "🦈", name: "Fin" },
    { id: "tiger", emoji: "🐯", name: "Stripes" },
    { id: "octopus", emoji: "🐙", name: "Inky" },
    { id: "dino", emoji: "🦖", name: "Rex" }
  ],

  difficulties: {
    chilled: { label: "Chilled", icon: "🧊", blurb: "Fewer choices and more help." },
    normal: { label: "Normal", icon: "🙂", blurb: "The standard game." },
    spicy: { label: "Spicy", icon: "🌶️", blurb: "More choices, harder questions, less help." }
  },

  codePictures: ["🚀", "⭐", "🍕", "⚽", "🐶", "🎮", "🌈", "🍩", "🎧"],
  codeNames: { "🚀": "rocket", "⭐": "star", "🍕": "pizza", "⚽": "football", "🐶": "dog", "🎮": "controller", "🌈": "rainbow", "🍩": "doughnut", "🎧": "headphones" },
  ks4Code: ["⭐", "🎧", "🍩"],

  /* ---------------- Start Line (baseline) ---------------- */
  startLine: {
    knowledge: [
      { q: "Which one is an OUTPUT device?", a: "🔊 Speakers", w: ["⌨️ Keyboard", "🖱️ Mouse", "🎤 Microphone"] },
      { q: "What does this icon usually mean?", pic: "💾", a: "Save", w: ["Delete", "Print", "Search"] },
      { q: "Which is the strongest password?", a: "PurpleTrainBiscuit", w: ["123456", "dog", "myname2012"] },
      { q: "Someone you don't know online asks for your address. What should you do?", a: "Don't reply, and tell a trusted adult", w: ["Tell them", "Send a photo instead", "Ask for their address first"] },
      { q: "Which app is best for making a slideshow?", a: "📽️ PowerPoint", w: ["🎵 Spotify", "📊 Excel", "🧮 Calculator"] },
      { q: "What is a spreadsheet good for?", a: "Working with numbers and tables", w: ["Editing photos", "Making phone calls", "Playing music"] },
      { q: "What is a web browser?", a: "An app for visiting websites, like Chrome or Edge", w: ["A type of virus", "A key on the keyboard", "A kind of printer"] },
      { q: "What does Ctrl + Z do?", a: "Undo", w: ["Zoom in", "Save", "Close the app"] }
    ],
    confidence: [
      { id: "good", q: "I'm good with computers." },
      { id: "like", q: "I like using computers." },
      { id: "safe", q: "I know how to stay safe online." },
      { id: "job", q: "I'd like a job that uses tech." }
    ],
    putOff: [
      { id: "reading", t: "Lots of reading", pic: "📖" },
      { id: "typing", t: "Typing", pic: "⌨️" },
      { id: "slow", t: "Slow laptops", pic: "🐢" },
      { id: "passwords", t: "Forgetting passwords", pic: "🔑" },
      { id: "stuck", t: "Getting stuck", pic: "😵" },
      { id: "boring", t: "It's boring", pic: "😴" },
      { id: "nothing", t: "Nothing, I like them", pic: "👍" }
    ]
  },

  /* ---------------- Warm-ups ---------------- */
  typingWords: {
    chilled: ["cat", "dog", "sun", "map", "red", "cup", "box", "hat", "pen", "run", "fun", "bus", "car", "web", "app", "win", "key", "top"],
    normal: ["game", "ball", "phone", "music", "mouse", "click", "save", "file", "goal", "team", "pizza", "level", "screen", "laptop", "folder", "share"],
    spicy: ["keyboard", "password", "printer", "monitor", "website", "download", "spreadsheet", "presentation", "browser", "shortcut", "storage", "processor"]
  },

  /* Word Up warm-up: guess the IT word from its meaning. The first letter is given. 3 to 5 letters.
     Chilled uses 3 and 4 letter words, normal 4 and 5, spicy 5. */
  wordUp: [
    { w: "app", d: "A program on a phone or tablet." },
    { w: "bug", d: "A mistake in a computer program." },
    { w: "usb", d: "The port you plug a memory stick into." },
    { w: "tab", d: "One page open along the top of your web browser." },
    { w: "web", d: "All the websites on the internet, linked together." },
    { w: "cpu", d: "The processor. The brain of the computer." },
    { w: "ram", d: "Memory the computer uses while it's working." },
    { w: "esc", d: "The key you press to escape or cancel." },
    { w: "code", d: "Instructions written for a computer to follow." },
    { w: "byte", d: "A small unit of data, made of 8 bits." },
    { w: "data", d: "Facts and figures that a computer stores." },
    { w: "file", d: "A saved document, photo or song." },
    { w: "save", d: "Keep your work so it isn't lost." },
    { w: "link", d: "Click it to jump to another page." },
    { w: "icon", d: "A small picture you click to open an app." },
    { w: "scan", d: "Copy a paper page into the computer." },
    { w: "undo", d: "Take back your last move. Ctrl and Z." },
    { w: "copy", d: "Make a duplicate of something. Ctrl and C." },
    { w: "spam", d: "Junk email that you didn't ask for." },
    { w: "chat", d: "Talk to people by typing messages online." },
    { w: "blog", d: "An online diary that people can read." },
    { w: "zoom", d: "Make the page look bigger." },
    { w: "chip", d: "A tiny part inside a computer that processes data." },
    { w: "post", d: "Share something on social media." },
    { w: "hack", d: "Break into a computer without permission." },
    { w: "mouse", d: "You move it around to point and click." },
    { w: "email", d: "A message sent over the internet." },
    { w: "click", d: "Press a mouse button." },
    { w: "cloud", d: "Online storage you can reach from any device." },
    { w: "virus", d: "A harmful program that can spread to other computers." },
    { w: "login", d: "Type your username and password to get in." },
    { w: "pixel", d: "A tiny dot that makes up the picture on a screen." },
    { w: "paste", d: "Put copied text somewhere new. Ctrl and V." },
    { w: "print", d: "Put your work onto paper." },
    { w: "emoji", d: "A small picture you add to a message." },
    { w: "share", d: "Send something to other people online." },
    { w: "robot", d: "A machine that is programmed to do jobs." },
    { w: "enter", d: "The key that starts a new line." },
    { w: "shift", d: "Hold this key down for one capital letter." },
    { w: "space", d: "The longest key on the keyboard." },
    { w: "input", d: "Information that goes INTO a computer." },
    { w: "crash", d: "When an app or computer suddenly stops working." },
    { w: "video", d: "Moving pictures you can watch and share." }
  ],

  /* ---------------- Worlds ---------------- */
  worlds: [
    {
      id: "w1", num: 1, name: "Know Your Kit", icon: "💻", colour: "#3DE0FF", status: "open",
      ocn: "IT User Fundamentals",
      code: ["🚀", "🐶", "🌈"],
      intro: "Get to know the machine: its parts, your files and the shortcuts that make you fast.",
      levels: [
        {
          id: "w1l1", title: "Meet the machine", icon: "🖥️",
          missions: [
            {
              id: "m1", type: "watch", title: "What's in a computer?", e: ["Explore"],
              video: null,
              cards: [
                { pic: "💻📱🎮", text: "A computer is any machine that takes information in, works on it, and gives something back." },
                { pic: "⌨️🖱️🎤📷", text: "INPUT devices put information IN. Keyboard, mouse, microphone and webcam." },
                { pic: "🧠", text: "The PROCESSOR is the brain. It does the thinking, really fast." },
                { pic: "🖥️🔊🖨️", text: "OUTPUT devices give information OUT. Screen, speakers and printer." },
                { pic: "💾☁️", text: "STORAGE keeps your work safe, on the laptop or online in the cloud." }
              ],
              questions: [
                { q: "Which one is an INPUT device?", a: "⌨️ Keyboard", w: ["🔊 Speakers", "🖨️ Printer", "🖥️ Screen"], hint: "Input means IN. You type information IN with it." },
                { q: "What does the processor do?", a: "It does the thinking", w: ["It prints pages", "It plays sound", "It charges the battery"], hint: "Think of it as the computer's brain." },
                { q: "Where can you store your work?", a: "On the laptop or in the cloud", w: ["In the speakers", "In the mouse", "In the screen"], hint: "Storage keeps things safe for later." }
              ]
            },
            {
              id: "m2", type: "sort", title: "In or out?", e: ["Explore"],
              prompt: "Is it INPUT or OUTPUT?",
              hint: "Input puts information IN to the computer. Output gives information OUT to you.",
              buckets: [
                { id: "in", label: "Input", pic: "⬅️", sub: "puts info in" },
                { id: "out", label: "Output", pic: "➡️", sub: "gives info out" }
              ],
              cards: [
                { t: "Keyboard", pic: "⌨️", b: "in" }, { t: "Screen", pic: "🖥️", b: "out" },
                { t: "Mouse", pic: "🖱️", b: "in" }, { t: "Speakers", pic: "🔊", b: "out" },
                { t: "Microphone", pic: "🎤", b: "in" }, { t: "Printer", pic: "🖨️", b: "out" },
                { t: "Webcam", pic: "📷", b: "in" }, { t: "Headphones", pic: "🎧", b: "out" }
              ],
              counts: { chilled: 4, normal: 6, spicy: 8 }
            },
            {
              id: "m3", type: "label", title: "Label the laptop", e: ["Explore"],
              targets: [
                { id: "screen", label: "Screen" },
                { id: "keyboard", label: "Keyboard" },
                { id: "trackpad", label: "Trackpad" },
                { id: "webcam", label: "Webcam" },
                { id: "usb", label: "USB port" },
                { id: "power", label: "Power button" }
              ],
              counts: { chilled: 3, normal: 4, spicy: 6 }
            }
          ],
          side: {
            id: "side", type: "sort", title: "Hidden computers", e: ["Explore", "Evaluate"],
            prompt: "Does it have a computer inside?",
            hint: "If it can be programmed, show a screen or connect to the internet, there's a computer inside.",
            buckets: [
              { id: "yes", label: "Computer inside", pic: "💡", sub: "" },
              { id: "no", label: "No computer", pic: "❌", sub: "" }
            ],
            cards: [
              { t: "Games console", pic: "🎮", b: "yes" }, { t: "Football", pic: "⚽", b: "no" },
              { t: "Smartphone", pic: "📱", b: "yes" }, { t: "Banana", pic: "🍌", b: "no" },
              { t: "Smart watch", pic: "⌚", b: "yes" }, { t: "Pencil", pic: "✏️", b: "no" },
              { t: "Cash machine", pic: "🏧", b: "yes" }, { t: "Sock", pic: "🧦", b: "no" },
              { t: "Modern car", pic: "🚗", b: "yes" }, { t: "Book", pic: "📕", b: "no" }
            ],
            counts: { chilled: 6, normal: 8, spicy: 10 }
          }
        },
        {
          id: "w1l2", title: "Files and folders", icon: "📁",
          missions: [
            {
              id: "m1", type: "watch", title: "Files and folders", e: ["Explore", "Exhibit"],
              video: null,
              cards: [
                { pic: "📄🖼️🎵🎬", text: "Everything you save is a FILE. A photo, a song, a video or a document." },
                { pic: "📁", text: "A FOLDER is a box that holds files, so they don't get lost." },
                { pic: "🗄️", text: "Folders can go inside folders, like a drawer inside a cupboard." },
                { pic: "🏷️", text: "Every file has a name. A good name tells you what's inside." }
              ],
              questions: [
                { q: "What is a folder for?", a: "Keeping files organised", w: ["Charging the laptop", "Playing music", "Printing pages"], hint: "Think of a box for your stuff." },
                { q: "Which of these is a file?", a: "A photo you saved", w: ["The keyboard", "The screen", "The Wi-Fi"], hint: "A file is something you SAVE." },
                { q: "Which is the best name for a football poster?", a: "football poster", w: ["aaaaaa", "stuff", "new document 7"], hint: "A good name tells you what's inside." }
              ]
            },
            {
              id: "m2", type: "sort", title: "Tidy the desktop", e: ["Exhibit"],
              prompt: "Put each file in the right folder.",
              hint: "Look at the end of the name. .jpg and .png are pictures. .mp3 and .wav are music. .mp4 and .mov are videos.",
              buckets: [
                { id: "pics", label: "Pictures", pic: "🖼️", sub: "" },
                { id: "music", label: "Music", pic: "🎵", sub: "" },
                { id: "videos", label: "Videos", pic: "🎬", sub: "" }
              ],
              cards: [
                { t: "holiday.jpg", pic: "🏖️", b: "pics" }, { t: "song.mp3", pic: "🎶", b: "music" }, { t: "goal.mp4", pic: "⚽", b: "videos" },
                { t: "selfie.png", pic: "🤳", b: "pics" }, { t: "beat.wav", pic: "🥁", b: "music" }, { t: "dance.mov", pic: "💃", b: "videos" },
                { t: "dog.jpg", pic: "🐶", b: "pics" }, { t: "podcast.mp3", pic: "🎙️", b: "music" }, { t: "trailer.mp4", pic: "🍿", b: "videos" }
              ],
              counts: { chilled: 3, normal: 6, spicy: 9 }
            },
            {
              id: "m3", type: "practical", title: "Make your Level Up folder", e: ["Exhibit"],
              intro: "Now do it for real on your laptop. Tick each step when you've done it.",
              steps: [
                "Go to your Documents or your desktop.",
                "Right-click on an empty space.",
                "Choose New, then Folder.",
                "Type the name: Level Up",
                "Press Enter."
              ],
              introTouch: "Now do it for real on your phone or tablet. Tick each step when you've done it.",
              stepsTouch: [
                "Open the Files app.",
                "Go to Documents or your main storage.",
                "Tap the menu (⋮ or ⋯) or the + button.",
                "Choose New folder.",
                "Type the name Level Up, then tap OK or Done."
              ],
              done: "I made my folder!"
            }
          ],
          side: {
            id: "side", type: "match", title: "Match the file", e: ["Explore"],
            prompt: "Match each file ending to what it is.",
            hint: "Think about which app would open it.",
            pairs: [
              { a: ".jpg", b: "📷 Photo" },
              { a: ".mp3", b: "🎵 Song" },
              { a: ".mp4", b: "🎬 Video" },
              { a: ".docx", b: "📝 Word document" },
              { a: ".pptx", b: "📽️ Slideshow" },
              { a: ".xlsx", b: "📊 Spreadsheet" }
            ],
            counts: { chilled: 3, normal: 4, spicy: 6 }
          }
        },
        {
          id: "w1l3", title: "Shortcut ninja", icon: "⚡",
          missions: [
            {
              id: "m1", type: "watch", title: "Save it, undo it", e: ["Exhibit"],
              video: null,
              cards: [
                { pic: "💾", text: "SAVE keeps your work. If you don't save, it can vanish." },
                { pic: "⌨️", text: "Shortcut: hold Ctrl and tap S to save. Do it often!" },
                { pic: "↩️", text: "Made a mistake? Ctrl and Z is UNDO. It takes back your last move." },
                { pic: "📋", text: "Ctrl and C copies. Ctrl and V pastes. Copy once, paste as many times as you like." }
              ],
              questions: [
                { q: "What does Ctrl + S do?", a: "Saves your work", w: ["Opens Spotify", "Shuts down", "Deletes your work"], hint: "S is for Save." },
                { q: "Oops! You deleted your title. What do you press?", a: "Ctrl + Z", w: ["The power button", "Ctrl + P", "Ctrl + S"], hint: "Z is Undo. It takes back your last move." },
                { q: "Ctrl + C, then Ctrl + V will...", a: "Copy and paste", w: ["Call a friend", "Change the colour", "Close the app"], hint: "C is for Copy. V is right next to it." }
              ]
            },
            {
              id: "m2", type: "keys", title: "Shortcut ninja", e: ["Explore"],
              intro: "Press the real keys on your keyboard. Hold Ctrl down, then tap the letter.",
              introTouch: "Use the keyboard below. Tap Ctrl, then tap the letter. On a laptop you hold Ctrl down while you press the letter.",
              rounds: [
                { key: "s", label: "Save" },
                { key: "z", label: "Undo" },
                { key: "c", label: "Copy" },
                { key: "v", label: "Paste" },
                { key: "a", label: "Select everything" },
                { key: "p", label: "Print" }
              ],
              counts: { chilled: 3, normal: 4, spicy: 6 }
            },
            {
              id: "m3", type: "quiz", title: "Save or lose?", e: ["Exhibit", "Evaluate"],
              questions: [
                { q: "You've worked for 20 minutes and the laptop says the battery is low. What do you do first?", a: "Save my work", w: ["Shout at it", "Keep going", "Close the lid"], hint: "Protect your work before anything else." },
                { q: "Where should you save your Level Up work?", a: "📁 In my Level Up folder", w: ["🗑️ In the bin", "Anywhere at all", "Nowhere"], hint: "You made a folder for it." },
                { q: "Which is a good file name?", a: "ICT poster January", w: ["asdfgh", "untitled 12", "final final FINAL"], hint: "Could you find it again in a month?" },
                { q: "What's the difference between Save and Save As?", a: "Save As lets you pick a new name or place", w: ["Save As prints it", "Save As deletes it", "They're exactly the same"], hint: "Save As asks you a question first.", spicy: true }
              ]
            }
          ],
          side: {
            id: "side", type: "quiz", title: "Key master", e: ["Explore"],
            questions: [
              { q: "Which key rubs out the letter before the cursor?", a: "⌫ Backspace", w: ["⏎ Enter", "⇧ Shift", "⇥ Tab"], hint: "It points backwards." },
              { q: "Which key makes ONE capital letter?", a: "⇧ Shift", w: ["Space bar", "Enter", "Caps Lock"], hint: "Hold it down while you tap the letter." },
              { q: "Which key starts a new line?", a: "⏎ Enter", w: ["Space bar", "Backspace", "Shift"], hint: "You also press it to send a message." },
              { q: "Which key puts a gap between words?", a: "Space bar", w: ["Enter", "Shift", "Tab"], hint: "It's the longest key." },
              { q: "Which key makes EVERYTHING capitals until you press it again?", a: "Caps Lock", w: ["Backspace", "Enter", "Shift"], hint: "It locks the capitals on." }
            ]
          }
        },
        {
          id: "w1boss", title: "Kit Boss", icon: "👾", boss: true,
          bossName: "The Glitch",
          missions: [
            {
              id: "m1", type: "boss", title: "Beat The Glitch", e: ["Explore", "Exhibit"],
              counts: { chilled: 6, normal: 8, spicy: 10 },
              questions: [
                { q: "Which is an OUTPUT device?", a: "🔊 Speakers", w: ["🖱️ Mouse", "⌨️ Keyboard", "🎤 Microphone"], hint: "Output gives information OUT to you." },
                { q: "The brain of the computer is the...", a: "Processor", w: ["Plug", "Mouse mat", "Screen"], hint: "It does all the thinking." },
                { q: "A folder is used to...", a: "Keep files organised", w: ["Charge the laptop", "Print pages", "Make it faster"], hint: "Think of a box for your stuff." },
                { q: "song.mp3 is a...", a: "🎵 Music file", w: ["📁 Folder", "📷 Photo", "🎬 Video"], hint: ".mp3 files are things you listen to." },
                { q: "Ctrl + S...", a: "Saves", w: ["Shares", "Shuts down", "Selects"], hint: "S is for Save." },
                { q: "Ctrl + Z...", a: "Undoes your last move", w: ["Deletes everything", "Zooms in", "Closes the app"], hint: "It takes back a mistake." },
                { q: "The best name for your science homework is...", a: "science homework", w: ["aaaa", "untitled", "document1"], hint: "A good name tells you what's inside." },
                { q: "A webcam is an...", a: "Input device", w: ["Printer", "Output device", "Storage device"], hint: "It sends pictures IN to the computer." },
                { q: "Cloud storage means your files are kept...", a: "Online, so you can reach them on other devices", w: ["In the sky", "In the speakers", "Only on a memory stick"], hint: "Think about getting your work on a different laptop.", spicy: true },
                { q: "Which key makes ONE capital letter?", a: "⇧ Shift", w: ["Tab", "Enter", "Caps Lock"], hint: "Hold it while you tap the letter.", spicy: true }
              ]
            }
          ]
        }
      ]
    },
    {
      id: "w2", num: 2, name: "Safe Online", icon: "🛡️", colour: "#7CFF6B", status: "soon",
      ocn: "Being Safe and Responsible Online", code: ["⚽", "🍩", "⭐"],
      intro: "Passwords, scams, group chats and spotting what's real.", levels: []
    },
    {
      id: "w3", num: 3, name: "Create", icon: "🎨", colour: "#FFD23F", status: "soon",
      ocn: "Imaging Software Tools", code: ["🎮", "🚀", "🎧"],
      intro: "Edit photos, make a poster and a 15 second video.", levels: []
    },
    {
      id: "w4", num: 4, name: "Numbers", icon: "📊", colour: "#FF9F43", status: "soon",
      ocn: "Spreadsheet Software", code: ["🌈", "🍕", "🐶"],
      intro: "League tables, budgets and your first formulas.", levels: []
    }
  ],

  /* ---------------- KS4 secret world ---------------- */
  ks4: {
    title: "Secret world: KS4",
    intro: "At 14+ you could study the OCN NI Level 1 Award in Information Technology Applications. These are some of its real units. The ones you've already tried have a tick.",
    units: [
      { name: "IT User Fundamentals", pic: "💻", world: "w1" },
      { name: "Being Safe and Responsible Online", pic: "🛡️", world: "w2" },
      { name: "Imaging Software Tools", pic: "🎨", world: "w3" },
      { name: "Spreadsheet Software", pic: "📊", world: "w4" },
      { name: "Presentation Software", pic: "📽️", world: null },
      { name: "Capture, Edit and Present Video Sequences", pic: "🎬", world: null },
      { name: "Social Media", pic: "💬", world: null },
      { name: "Using Mobile IT Devices", pic: "📱", world: null },
      { name: "Introduction to Cyber Security", pic: "🔐", world: null }
    ]
  }
};

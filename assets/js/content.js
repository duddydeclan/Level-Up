/* Level Up content. © 2026 Declan Duddy. All rights reserved.
   Everything pupils see lives in this file, so new worlds are added here, not in the engine.
   Quiz format: { q, pic, a: right answer, w: [wrong answers, easiest first], hint, spicy }
   Internal keys: chilled = Amateur, normal = Pro, spicy = Expert, elite = Elite.
   Amateur shows 2 options, Pro 3, Expert and Elite 4. Questions marked spicy appear on Expert and Elite.
   Elite also asks for short answers to be typed from memory. */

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
    chilled: { label: "Amateur", icon: "👟", blurb: "Two answers to choose from, with extra help." },
    normal: { label: "Pro", icon: "⚽", blurb: "Three answers to choose from. The standard game." },
    spicy: { label: "Expert", icon: "🔥", blurb: "Four answers, Level 1 stretch questions and less help." },
    elite: { label: "Elite", icon: "👑", blurb: "Type some answers from memory, with every stretch question and task." }
  },

  codePictures: ["🚀", "⭐", "🍕", "⚽", "🐶", "🎮", "🌈", "🍩", "🎧"],
  codeNames: { "🚀": "rocket", "⭐": "star", "🍕": "pizza", "⚽": "football", "🐶": "dog", "🎮": "controller", "🌈": "rainbow", "🍩": "doughnut", "🎧": "headphones" },
  ks4Code: ["⭐", "🎧", "🍩"],
  finishCode: ["🎧", "⚽", "🚀"],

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
    spicy: ["keyboard", "password", "printer", "monitor", "website", "download", "spreadsheet", "presentation", "browser", "shortcut", "storage", "processor"],
    elite: ["cybersecurity", "encryption", "algorithm", "hyperlink", "bluetooth", "firewall", "screenshot", "notification", "attachment", "artificial", "touchscreen", "broadband"]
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
    { w: "video", d: "Moving pictures you can watch and share." },
    { w: "abort", d: "Stop a task before it finishes." },
    { w: "block", d: "Stop someone from contacting you online." },
    { w: "cache", d: "Saved copies of web pages that help them load faster." },
    { w: "close", d: "Shut a window or an app." },
    { w: "debug", d: "Find and fix mistakes in a program." },
    { w: "erase", d: "Rub out or delete completely." },
    { w: "field", d: "One box on a form where you type something." },
    { w: "forum", d: "A website where people post questions and replies." },
    { w: "frame", d: "One single picture in a video or animation." },
    { w: "image", d: "A picture on a computer." },
    { w: "laser", d: "A type of printer that uses toner and a beam of light." },
    { w: "layer", d: "Part of a picture you can edit on its own, stacked like sheets of paper." },
    { w: "macro", d: "A recorded set of steps you can play back to save time." },
    { w: "media", d: "Pictures, sound and video." },
    { w: "modem", d: "A box that connects your home to the internet." },
    { w: "paint", d: "A simple app for drawing pictures." },
    { w: "patch", d: "An update that fixes a problem in software." },
    { w: "query", d: "A question you ask a database." },
    { w: "queue", d: "Jobs waiting in a line, like documents waiting to print." },
    { w: "reset", d: "Start again with the original settings." },
    { w: "table", d: "Information set out in rows and columns." }
  ],

  /* Robot Run warm-up: the mazes get harder. S is the start, G the battery, # a wall.
     max limits the blocks, and loop shows the Repeat control. */
  robotRun: [
    { rows: ["S.G"], face: "right", hint: "Two steps forward." },
    { rows: ["S#", ".#", "G#"], face: "down", hint: "The robot is facing down." },
    { rows: ["..S", ".##", "G##"], face: "left", hint: "Go left, then turn left to face down." },
    { rows: ["S.#", "#..", "##G"], face: "right", hint: "Forward, turn right, forward, turn left, forward, turn right, forward." },
    { rows: ["S...#", "#.#.#", "#.#.G"], face: "right", hint: "Don't go down the first gap. It's a dead end." },
    { rows: ["S#..G", ".#.##", "...##"], face: "down", hint: "Down, along, up, then along." },
    { rows: ["S.....G"], face: "right", max: 2, loop: true, hint: "Use 1 Forward block and repeat it 6 times." },
    { rows: ["S...", "###.", "###.", "###G"], face: "right", max: 4, loop: true, hint: "Forward 3 times, turn right, then repeat it." },
    { rows: ["S.##", "#..#", "##..", "###G"], face: "right", max: 4, loop: true, hint: "Forward, turn right, forward, turn left. Repeat it 3 times." }
  ],

  /* ---------------- Worlds ---------------- */
  worlds: [
    {
      id: "w1", num: 1, name: "Know Your Kit", icon: "💻", colour: "#3DE0FF", status: "open",
      ocn: "IT User Fundamentals",
      code: ["🚀", "🐶", "🌈"],
      intro: "Get to know the machine: its parts, your files and the shortcuts that make you fast.",
      // What pupils can do by the end of the world: 2 "I can" statements per level
      learnt: [
        { lv: "w1l1", t: "I can name input, output and storage devices." },
        { lv: "w1l1", t: "I can label the parts of a laptop." },
        { lv: "w1l2", t: "I can sort files into folders and give them good names." },
        { lv: "w1l2", t: "I can make my own folder for my work." },
        { lv: "w1l3", t: "I can save, undo, copy and paste with shortcuts." },
        { lv: "w1l3", t: "I know when to use Save and when to use Save As." }
      ],
      career: {
        title: "IT Technician", icon: "🛠️", app: "Microsoft Word", e: ["Express", "Exhibit"],
        brief: "New pupils keep asking how the laptops work. Make them a one-page help sheet.",
        steps: [
          "Open Word and start a blank document.",
          "Type the title My Laptop Help Sheet. Make it big and bold.",
          "Take a screenshot of your desktop with Windows key + Shift + S, then paste it in with Ctrl + V.",
          "List 3 input devices and 3 output devices on your laptop.",
          "Add your 3 favourite shortcuts, like Ctrl + S to save.",
          "Save it as Help sheet in your Level Up folder."
        ],
        stepsTouch: [
          "Open the Word app and start a blank document.",
          "Type the title My Device Help Sheet. Make it big and bold.",
          "Take a screenshot of your home screen and add it as a picture.",
          "List 3 ways to put information in and 3 ways to get it out.",
          "Add 3 tips for keeping your device working well.",
          "Save it as Help sheet."
        ],
        stretch: [
          "Put your input and output devices in a table with two columns.",
          "Add a page border, then run the spell checker."
        ]
      },
      levels: [
        {
          id: "w1l1", title: "Meet the machine", icon: "🖥️",
          missions: [
            {
              id: "m1", type: "watch", title: "What's in a computer?", e: ["Explore"],
              video: "clips/w1l1-m1.mp4?v=2", poster: "clips/w1l1-m1.jpg?v=2",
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
              video: "clips/w1l2-m1.mp4", poster: "clips/w1l2-m1.jpg",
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
            id: "side", type: "match", title: "Match the file", e: ["Explore"], mono: true, ask: "What is a {a} file?",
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
              video: "clips/w1l3-m1.mp4", poster: "clips/w1l3-m1.jpg",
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
      id: "w2", num: 2, name: "Safe Online", icon: "🛡️", colour: "#7CFF6B", status: "open",
      ocn: "Being Safe and Responsible Online", code: ["⚽", "🍩", "⭐"],
      intro: "Passwords, group chats, fake news and scams. Stay safe and smart online.",
      // What pupils can do by the end of the world: 2 "I can" statements per level
      learnt: [
        { lv: "w2l1", t: "I can make a strong password and keep it to myself." },
        { lv: "w2l1", t: "I know which personal details to keep private." },
        { lv: "w2l2", t: "I know what to do if someone is nasty to me online." },
        { lv: "w2l2", t: "I know that what I post can stay online for years." },
        { lv: "w2l3", t: "I can spot the signs of a scam." },
        { lv: "w2l3", t: "I know what malware is and how to protect my device." }
      ],
      career: {
        title: "Online Safety Officer", icon: "🛡️", app: "Microsoft PowerPoint", e: ["Express", "Exchange", "Exhibit"],
        brief: "A P7 class starts secondary school soon. Make 3 slides that teach them how to stay safe online.",
        steps: [
          "Open PowerPoint and pick a design.",
          "Slide 1: a title, like Staying Safe Online, and your first name only.",
          "Slide 2: 3 tips for a strong password.",
          "Slide 3: what to do if something online upsets you.",
          "Add a picture or an icon to each slide. Try Insert, then Icons.",
          "Add a transition between the slides.",
          "Save it as Safe Online in your Level Up folder."
        ],
        stepsTouch: [
          "Open the PowerPoint app and pick a design.",
          "Slide 1: a title, like Staying Safe Online, and your first name only.",
          "Slide 2: 3 tips for a strong password.",
          "Slide 3: what to do if something online upsets you.",
          "Add a picture or an icon to each slide.",
          "Add a transition between the slides.",
          "Save it as Safe Online."
        ],
        stretch: [
          "Add slide 4: 3 red flags that show a message could be a scam.",
          "Present your slides to your teacher or a friend."
        ]
      },
      levels: [
        {
          id: "w2l1", title: "Lock it down", icon: "🔐",
          missions: [
            {
              id: "m1", type: "watch", title: "Staying safe online", e: ["Exchange"],
              video: "clips/w2l1-m1.mp4", poster: "clips/w2l1-m1.jpg",
              cards: [
                { pic: "🛡️", text: "E-Safety means Electronic Safety: staying safe and smart when you use the internet." },
                { pic: "🔒", text: "Keep personal information private. That means your address, phone number, school and passwords." },
                { pic: "🔑", text: "A strong password is long. Use at least 12 characters, or three random words." },
                { pic: "🤐", text: "Never share your password, not even with your best mate." },
                { pic: "🔁", text: "Use a different password for each account, so one leak doesn't unlock everything." }
              ],
              questions: [
                { q: "What does E-Safety mean?", a: "Staying safe and smart online", w: ["Turning your phone off", "A type of virus", "Only emailing safely"], hint: "The E stands for Electronic." },
                { q: "Which of these should you keep private?", a: "🏠 Your home address", w: ["🍕 Your favourite food", "🎨 Your favourite colour", "🎬 Your favourite film"], hint: "Could a stranger use it to find you?" },
                { q: "Who should know your password?", a: "Only you, and maybe a parent or carer", w: ["Your whole class", "Anyone who asks nicely", "Your best mate"], hint: "A password is like a toothbrush. Don't share it." }
              ]
            },
            {
              id: "m2", type: "sort", title: "Strong or weak?", e: ["Explore", "Evaluate"],
              prompt: "Is each password STRONG or WEAK?",
              hint: "Strong passwords are long and hard to guess. Names, birthdays, teams and 123 are easy to guess.",
              buckets: [
                { id: "strong", label: "Strong", pic: "💪", sub: "hard to guess" },
                { id: "weak", label: "Weak", pic: "😬", sub: "easy to guess" }
              ],
              cards: [
                { t: "correct-pony-battery-staple", pic: "🔑", b: "strong" }, { t: "123456", pic: "🔑", b: "weak" },
                { t: "7#kP!zR9@xW2qLmv", pic: "🔑", b: "strong" }, { t: "password1", pic: "🔑", b: "weak" },
                { t: "PurpleTrainBiscuit", pic: "🔑", b: "strong" }, { t: "Emma2011", pic: "🔑", b: "weak" },
                { t: "SockRocketGarden7", pic: "🔑", b: "strong" }, { t: "Hotspur#1", pic: "🔑", b: "weak" },
                { t: "qwerty", pic: "🔑", b: "weak" }
              ],
              counts: { chilled: 4, normal: 6, spicy: 9 }
            },
            {
              id: "m3", type: "quiz", title: "Password rules", e: ["Exchange"],
              questions: [
                { q: "How long should a strong password be?", a: "At least 12 characters", w: ["As short as possible", "Just your first name", "3 letters"], hint: "Longer passwords are harder to crack." },
                { q: "Should you use the same password for everything?", a: "No, use a different one for each account", w: ["Only for games", "Yes, it's easier to remember", "Yes, if it has a number in it"], hint: "If one gets leaked, the others stay safe." },
                { q: "Which is the best tip for a strong password?", a: "Use three random words", w: ["Use 123456", "Use your name and birthday", "Use your pet's name"], hint: "Random words are easy for you to remember and hard for others to guess." },
                { q: "Your mate asks for your password to help you level up. What do you do?", a: "Say no and keep it private", w: ["Write it on your hand", "Post it in the group chat", "Give it to them"], hint: "Even friends fall out. Keep it to yourself." },
                { q: "What is two-factor authentication (2FA)?", a: "A second check, like a code sent to your phone", w: ["A game mode", "A type of virus", "A second password you tell friends"], hint: "It's an extra lock on top of your password.", spicy: true }
              ]
            }
          ],
          side: {
            id: "side", type: "sort", title: "Private or OK to share?", e: ["Exchange", "Evaluate"],
            prompt: "Keep it private, or OK to share?",
            hint: "If a stranger could use it to find you or get into your accounts, keep it private.",
            buckets: [
              { id: "private", label: "Keep private", pic: "🔒", sub: "" },
              { id: "share", label: "OK to share", pic: "👍", sub: "" }
            ],
            cards: [
              { t: "Home address", pic: "🏠", b: "private" }, { t: "Favourite film", pic: "🎬", b: "share" },
              { t: "Phone number", pic: "📞", b: "private" }, { t: "Favourite food", pic: "🍕", b: "share" },
              { t: "Password", pic: "🔑", b: "private" }, { t: "A drawing you made", pic: "🎨", b: "share" },
              { t: "School name", pic: "🏫", b: "private" }, { t: "A song you like", pic: "🎵", b: "share" },
              { t: "Date of birth", pic: "🎂", b: "private" }, { t: "Holiday dates while you're away", pic: "✈️", b: "private" }
            ],
            counts: { chilled: 6, normal: 8, spicy: 10 }
          }
        },
        {
          id: "w2l2", title: "Social smarts", icon: "💬",
          missions: [
            {
              id: "m1", type: "watch", title: "Social media and you", e: ["Exchange"],
              video: "clips/w2l2-m1.mp4", poster: "clips/w2l2-m1.jpg",
              cards: [
                { pic: "📱", text: "Social media means apps and sites where you share, post and chat with other people." },
                { pic: "🔞", text: "Most social media apps say you must be at least 13 to have an account." },
                { pic: "👣", text: "Your digital footprint is everything you leave online: posts, likes, comments and searches. It can stay there for years." },
                { pic: "😠", text: "Cyberbullying is using phones or apps to upset, threaten or embarrass someone." },
                { pic: "📸", text: "If it happens to you: don't reply, screenshot it, block, report, and tell an adult you trust." },
                { pic: "🆘", text: "Worried about something online? You're never in trouble for asking for help. Childline is free on 0800 1111." }
              ],
              questions: [
                { q: "What is a digital footprint?", a: "Everything you leave online", w: ["A type of shoe", "A step counter", "A footprint emoji"], hint: "Think about posts, likes and searches." },
                { q: "Someone in a group chat keeps sending you nasty messages. What's the best first step?", a: "Don't reply, screenshot it and tell an adult", w: ["Delete your phone", "Keep it to yourself", "Send something nastier back"], hint: "Keep evidence and get help. Never bully back." },
                { q: "Most social media apps say you need to be at least...", a: "13", w: ["5", "21", "8"], hint: "It's the age you become a teenager." }
              ]
            },
            {
              id: "m2", type: "sort", title: "Good move or bad move?", e: ["Exchange", "Evaluate"],
              prompt: "Is it a good move or a bad move online?",
              hint: "Good moves keep you and other people safe, and they're kind.",
              buckets: [
                { id: "good", label: "Good move", pic: "✅", sub: "" },
                { id: "bad", label: "Bad move", pic: "❌", sub: "" }
              ],
              cards: [
                { t: "Block and report a bully", pic: "💭", b: "good" }, { t: "Bully them back", pic: "💭", b: "bad" },
                { t: "Set your account to private", pic: "💭", b: "good" }, { t: "Accept a request from a stranger", pic: "💭", b: "bad" },
                { t: "Tell an adult when something worries you", pic: "💭", b: "good" }, { t: "Share your location in a post", pic: "💭", b: "bad" },
                { t: "Ask before posting a photo of a friend", pic: "💭", b: "good" }, { t: "Meet someone you only know online", pic: "💭", b: "bad" },
                { t: "Think before you post", pic: "💭", b: "good" }, { t: "Post a photo of a friend without asking", pic: "💭", b: "bad" }
              ],
              counts: { chilled: 4, normal: 6, spicy: 10 }
            },
            {
              id: "m3", type: "quiz", title: "What would you do?", e: ["Exchange", "Evaluate"],
              questions: [
                { q: "Someone you only know online asks to meet up. What do you do?", a: "Say no and tell an adult you trust", w: ["Send them your address", "Go on your own", "Go, but take a friend"], hint: "People online aren't always who they say they are." },
                { q: "A friend sends you an embarrassing photo of someone else. What should you do?", a: "Don't share it, and tell them it's not OK", w: ["Save it for later", "Post it on your story", "Share it in the group chat"], hint: "How would you feel if it was you?" },
                { q: "What does oversharing mean?", a: "Posting too much personal information", w: ["Sharing a pizza", "Posting nothing at all", "Using lots of emojis"], hint: "It's about giving away too much about yourself." },
                { q: "What's the safest name to show on your profile?", a: "Just your first name", w: ["Your full name and school", "Your home address", "Your phone number"], hint: "A stranger shouldn't be able to find you from it.", spicy: true },
                { q: "What is catfishing?", a: "Pretending to be someone else online to trick people", w: ["Fishing with a cat", "Posting cat videos", "Blocking someone"], hint: "A fake profile is part of it.", spicy: true }
              ]
            }
          ],
          side: {
            id: "side", type: "match", title: "Social media words", e: ["Explore"], ask: "What does {a} mean?",
            prompt: "Match each word to what it means.",
            hint: "Read each meaning out loud and think which word fits.",
            pairs: [
              { a: "Trolling", b: "💬 Posting to start arguments" },
              { a: "Catfishing", b: "🎭 Pretending to be someone else" },
              { a: "Oversharing", b: "📢 Posting too much about yourself" },
              { a: "Hashtag", b: "#️⃣ A tag that links posts on a topic" },
              { a: "Influencer", b: "⭐ Someone paid to promote things" },
              { a: "Screen time", b: "⏱️ Time spent on devices" }
            ],
            counts: { chilled: 3, normal: 4, spicy: 6 }
          }
        },
        {
          id: "w2l3", title: "Cyber defender", icon: "🕵️",
          missions: [
            {
              id: "m1", type: "watch", title: "Fakes, scams and malware", e: ["Explore", "Evaluate"],
              video: "clips/w2l3-m1.mp4", poster: "clips/w2l3-m1.jpg",
              cards: [
                { pic: "📰", text: "Fake news is a story that isn't true. It's made to trick you or to get clicks." },
                { pic: "🎁", text: "Clickbait uses shocking headlines or free prizes. If it looks too good to be true, it probably is." },
                { pic: "🎣", text: "Phishing is a fake email or website that tries to trick you into giving away passwords or details." },
                { pic: "🦠", text: "Malware is software made to damage a device. Viruses, worms, trojans and spyware are all malware." },
                { pic: "🤖", text: "AI can make fake photos and videos. Check where something came from before you share it." },
                { pic: "🧱", text: "Protect yourself with strong passwords, anti-virus software, updates and a firewall." }
              ],
              questions: [
                { q: "What is phishing?", a: "Fake messages that trick you into giving away details", w: ["Catching fish online", "A type of game", "A safe way to log in"], hint: "It's like fishing, but for passwords." },
                { q: "A pop-up says you've won £500. What should you think?", a: "Too good to be true, so it's probably a scam", w: ["Share it with everyone", "Send them your bank details", "Brilliant, click it now"], hint: "Free prizes are a classic trick." },
                { q: "What is malware?", a: "Software made to damage or control a device", w: ["A type of keyboard", "A healthy app", "A safe download"], hint: "Mal means bad." }
              ]
            },
            {
              id: "m2", type: "spot", title: "Spot the scam", e: ["Explore", "Evaluate"],
              prompt: "This is a pretend web page. Find the red flags.",
              flags: [
                { id: "url", label: "Strange web address", why: "It ends in .shop and starts with http, not https. Real news sites don't look like this." },
                { id: "headline", label: "Too good to be true", why: "A free console for one simple trick, with lots of !!!, is classic clickbait." },
                { id: "timer", label: "Rushing you", why: "Scammers add a countdown so you act before you think." },
                { id: "form", label: "Asks for private details", why: "A real competition would never ask for your password." },
                { id: "spelling", label: "Spelling mistake", why: "CLIK is spelt wrong. Mistakes are a big warning sign." }
              ],
              parts: [
                { role: "url", text: "🔓 http://news24-uk.shop/win-prize/index.php?id=00133-487", flag: "url" },
                { role: "nav", text: "N24 NEWS   Home · UK · Sport · Win" },
                { role: "headline", text: "UK teens get a FREE games console using this ONE simple trick!!!", flag: "headline" },
                { role: "timer", text: "⏰ Offer ends in 09:59!", flag: "timer" },
                { role: "photo", text: "🎮📦" },
                { role: "text", text: "Thousands of lucky winners have already claimed theirs this week." },
                { role: "form", text: "To claim, type your name, home address and password: ▭▭▭▭▭▭", flag: "form" },
                { role: "button", text: "CLIK HERE NOW", flag: "spelling" },
                { role: "footer", text: "© N24 News · About · Contact" }
              ],
              counts: { chilled: 3, normal: 4, spicy: 5 }
            },
            {
              id: "m3", type: "match", title: "Threat or defence?", e: ["Explore"], ask: "What does {a} mean?",
              prompt: "Match each word to what it does.",
              hint: "Look for a clue in the word itself.",
              pairs: [
                { a: "Virus", b: "🦠 Copies itself and damages files" },
                { a: "Spyware", b: "👀 Secretly sends your info to someone" },
                { a: "Phishing", b: "🎣 Fake messages that steal details" },
                { a: "Spam", b: "📨 Junk messages sent in bulk" },
                { a: "Hacking", b: "🔓 Getting into a system without permission" },
                { a: "Trojan", b: "🐴 Hides inside something that looks safe" },
                { a: "Firewall", b: "🧱 Controls what comes in and out of a network" },
                { a: "Encryption", b: "🔐 Scrambles data so others can't read it" }
              ],
              counts: { chilled: 4, normal: 6, spicy: 8 }
            }
          ],
          side: {
            id: "side", type: "quiz", title: "Fill the gap", e: ["Explore"],
            questions: [
              { q: "_____ stops malware attacking your device.", a: "Anti-virus software", w: ["Spam", "A cookie", "A hacker"], hint: "It's a program you keep up to date." },
              { q: "A _____ pretends to be a trusted file to get into your computer.", a: "Trojan", w: ["Firewall", "Password", "Filter"], hint: "It's named after a wooden horse from an old Greek story." },
              { q: "_____ copy themselves and spread on their own.", a: "Worms", w: ["Cookies", "Passwords", "Firewalls"], hint: "They wriggle from device to device." },
              { q: "_____ collects your information and sends it to someone else.", a: "Spyware", w: ["Encryption", "Filtering", "Anti-virus"], hint: "It spies on you." },
              { q: "_____ means data is scrambled so it can't be read.", a: "Encryption", w: ["Spam", "Phishing", "Trolling"], hint: "Only someone with the key can unscramble it." },
              { q: "_____ stops pupils getting onto some websites at school.", a: "Filtering", w: ["Hacking", "Malware", "Clickbait"], hint: "It filters out sites you shouldn't see." }
            ]
          }
        },
        {
          id: "w2boss", title: "Scam Boss", icon: "🎣", boss: true,
          bossName: "The Phisher",
          missions: [
            {
              id: "m1", type: "boss", title: "Beat The Phisher", e: ["Exchange", "Evaluate"],
              counts: { chilled: 6, normal: 9, spicy: 12 },
              questions: [
                { q: "Which is the strongest password?", a: "correct-pony-battery-staple", w: ["123456", "password1", "Emma2011"], hint: "Long and random wins." },
                { q: "Which of these should you keep private?", a: "📞 Your phone number", w: ["🎵 A song you like", "🍕 Your favourite food", "🎬 Your favourite film"], hint: "Could a stranger use it to contact you?" },
                { q: "Bullying that happens online is called...", a: "Cyberbullying", w: ["Gaming", "Blogging", "Streaming"], hint: "Cyber means online." },
                { q: "Someone you only know online asks to meet. You...", a: "Say no and tell an adult you trust", w: ["Go on your own", "Send your address", "Go, but don't tell anyone"], hint: "People online aren't always who they say they are." },
                { q: "Phishing is...", a: "Fake messages that trick you into giving away details", w: ["A safe login page", "A fishing game", "A type of firewall"], hint: "It's fishing for your passwords." },
                { q: "If it looks too good to be true...", a: "It probably is", w: ["Click it fast", "Share it straight away", "It must be real"], hint: "Free prizes are a classic trick." },
                { q: "What should you do with nasty messages?", a: "Screenshot, block, report and tell an adult", w: ["Reply with something nastier", "Delete them and say nothing", "Share them with everyone"], hint: "Keep evidence and get help." },
                { q: "Your digital footprint is...", a: "Everything you leave online", w: ["Your shoe size", "Your step count", "Your phone's battery"], hint: "Posts, likes, comments and searches." },
                { q: "Where can you get free, private help any time?", a: "Childline on 0800 1111", w: ["A stranger in a chat", "A pop-up advert", "A random website"], hint: "It's free, and it's for young people." },
                { q: "Malware is...", a: "Software made to damage or control a device", w: ["A healthy app", "A new keyboard", "A type of password"], hint: "Mal means bad." },
                { q: "A firewall...", a: "Controls what comes in and out of a network", w: ["Heats up the laptop", "Deletes your photos", "Sends spam"], hint: "It's like a guard on the door.", spicy: true },
                { q: "Encryption...", a: "Scrambles data so only the right key can read it", w: ["Deletes all your files", "Makes the screen brighter", "Sends your data to everyone"], hint: "Think of a secret code.", spicy: true },
                { q: "A trojan...", a: "Hides inside something that looks safe", w: ["Protects your passwords", "Speeds up your laptop", "Is a type of keyboard"], hint: "Remember the wooden horse.", spicy: true }
              ]
            }
          ]
        }
      ]
    },
    {
      id: "w3", num: 3, name: "Create", icon: "🎨", colour: "#FFD23F", status: "open",
      ocn: "Imaging Software Tools", code: ["🎮", "🚀", "🎧"],
      intro: "Edit photos, make a poster and a 15-second video.",
      // What pupils can do by the end of the world: 2 "I can" statements per level
      learnt: [
        { lv: "w3l1", t: "I know that digital images are made of pixels." },
        { lv: "w3l1", t: "I can crop, rotate, flip and brighten a photo." },
        { lv: "w3l2", t: "I can make a poster that says what, where and when." },
        { lv: "w3l2", t: "I can pick colours that make text easy to read." },
        { lv: "w3l3", t: "I can plan a short video with a storyboard." },
        { lv: "w3l3", t: "I know how to trim a video and export it." }
      ],
      career: {
        title: "Graphic Designer", icon: "🎨", app: "Adobe Express", e: ["Express", "Evaluate", "Exhibit"],
        brief: "A youth club wants a poster for its games night. Design it in Adobe Express.",
        steps: [
          "Open Adobe Express and search the templates for games night or event poster.",
          "Pick a template and change the headline.",
          "Add where and when.",
          "Check the colours make the text easy to read.",
          "Swap in a picture from the free photos or icons.",
          "Download it as a PNG and save it in your Level Up folder."
        ],
        stepsTouch: [
          "Open the Adobe Express app and search the templates for games night or event poster.",
          "Pick a template and change the headline.",
          "Add where and when.",
          "Check the colours make the text easy to read.",
          "Swap in a picture from the free photos or icons.",
          "Download it as a PNG and save it to your device."
        ],
        stretch: [
          "Use Remove background on a photo.",
          "Animate the headline and download it as a video (MP4)."
        ]
      },
      levels: [
        {
          id: "w3l1", title: "Photo fixer", icon: "📸",
          missions: [
            {
              id: "m1", type: "watch", title: "What is a digital image?", e: ["Explore"],
              video: "clips/w3l1-m1.mp4", poster: "clips/w3l1-m1.jpg",
              cards: [
                { pic: "📷🖼️", text: "A digital image is a picture stored on a computer. Photos, drawings and screenshots are all digital images." },
                { pic: "🟥🟩🟦", text: "Every digital image is made of tiny squares of colour called PIXELS." },
                { pic: "🔍", text: "Zoom right in and you can see the pixels. More pixels means a sharper picture and a bigger file." },
                { pic: "✂️🔄☀️", text: "Imaging software lets you edit pictures. You can crop, rotate, flip, resize and change the colours." },
                { pic: "💾", text: "Photos are usually saved as JPG files. Logos and screenshots are often PNG files." },
                { pic: "©️", text: "Photos belong to the person who took them. Check you're allowed before you use one from the internet." }
              ],
              questions: [
                { q: "What are the tiny squares in a digital image called?", a: "Pixels", w: ["Bricks", "Folders", "Windows"], hint: "Pic is short for picture. El is short for element." },
                { q: "Which one is a picture file?", a: "photo.jpg", w: ["song.mp3", "essay.docx", "scores.xlsx"], hint: "JPG is the one for photos." },
                { q: "You find a great photo online. Before you use it, you should...", a: "Check you're allowed to use it", w: ["Change the colours so nobody knows", "Crop out the name", "Just use it, everything online is free"], hint: "Photos belong to the person who took them." }
              ]
            },
            {
              id: "m2", type: "edit", title: "Fix the photos", e: ["Express"],
              prompt: "Use the tools to fix each photo.",
              tasks: [
                { ask: "This photo is upside down. Turn it the right way up.", start: { rot: 180 }, goal: { rot: 0 }, hint: "Use the Rotate buttons. Each tap turns it a quarter of the way round." },
                { ask: "This photo is too dark. Make it brighter.", start: { light: 40 }, goal: { light: [85, 130] }, hint: "Tap the + next to Brightness a few times." },
                { ask: "Crop the photo so you only see the dog.", start: {}, goal: { crop: "dog" }, hint: "Look at Crop to, then pick the dog." },
                { ask: "The sign is back to front. Flip the photo so you can read it.", start: { flip: true }, goal: { flip: false }, hint: "Use Flip. It mirrors the photo." },
                { ask: "Give the photo a black and white filter.", start: {}, goal: { filter: "bw" }, hint: "Look at Filter, then pick Black and white." }
              ],
              counts: { chilled: 3, normal: 4, spicy: 5 }
            },
            {
              id: "m3", type: "quiz", title: "Which tool?", e: ["Explore", "Evaluate"],
              questions: [
                { q: "There's a messy bin at the edge of your photo. Which tool cuts it out?", a: "✂️ Crop", w: ["🔄 Rotate", "☀️ Brightness", "🎨 Filter"], hint: "You want to cut off the edge." },
                { q: "Your photo is on its side. Which tool fixes it?", a: "🔄 Rotate", w: ["✂️ Crop", "↔️ Flip", "☀️ Brightness"], hint: "You need to turn it round." },
                { q: "Your photo is too dark. What should you change?", a: "☀️ Brightness", w: ["🔄 Rotation", "✂️ Crop", "↔️ Flip"], hint: "How light or dark it is." },
                { q: "You made a mistake while editing. Which shortcut undoes it?", a: "Ctrl + Z", w: ["Ctrl + S", "Ctrl + P", "Ctrl + C"], hint: "You learned it in World 1." },
                { q: "A photo is too big to email. What should you do?", a: "Resize it to make it smaller", w: ["Rotate it", "Flip it", "Print it"], hint: "Fewer pixels means a smaller file." },
                { q: "Which file type can have a see-through background?", a: "PNG", w: ["JPG", "MP3", "TXT"], hint: "It's often used for logos.", spicy: true },
                { q: "Making a photo smaller changes...", a: "How many pixels it has", w: ["What is in the photo", "Who took it", "Its name"], hint: "Size is all about pixels.", spicy: true }
              ]
            }
          ],
          side: {
            id: "side", type: "match", title: "Editing words", e: ["Explore"], ask: "What does {a} mean?",
            prompt: "Match each word to what it does.",
            hint: "Think about what the word means in real life.",
            pairs: [
              { a: "Crop", b: "✂️ Cut off the edges" },
              { a: "Rotate", b: "🔄 Turn it round" },
              { a: "Flip", b: "↔️ Mirror it" },
              { a: "Resize", b: "📏 Make it bigger or smaller" },
              { a: "Filter", b: "🎨 Add an effect to the whole picture" },
              { a: "Brightness", b: "☀️ How light or dark it is" },
              { a: "Pixel", b: "🟦 A tiny square of colour" },
              { a: "Zoom", b: "🔍 Get a closer look" }
            ],
            counts: { chilled: 4, normal: 6, spicy: 8 }
          }
        },
        {
          id: "w3l2", title: "Poster power", icon: "🖼️",
          missions: [
            {
              id: "m1", type: "watch", title: "What makes a good poster?", e: ["Express", "Evaluate"],
              video: "clips/w3l2-m1.mp4", poster: "clips/w3l2-m1.jpg",
              cards: [
                { pic: "🎯👀", text: "Every poster has a PURPOSE, why it was made, and an AUDIENCE, who it's for." },
                { pic: "🔠", text: "Make the headline BIG and bold, so people can read it from across the room." },
                { pic: "📍📅⏰", text: "Give the key facts: WHAT is happening, WHERE it is and WHEN it is." },
                { pic: "⬛⬜", text: "Pick colours that are easy to read. Dark text on a light background works best." },
                { pic: "🖼️", text: "One or two good pictures beat lots of small ones. Leave some space." },
                { pic: "🔍✅", text: "Check your spelling and your facts before you print it or share it." }
              ],
              questions: [
                { q: "A poster's AUDIENCE is...", a: "The people it's for", w: ["The person who made it", "The printer", "The wall it goes on"], hint: "Who will read it?" },
                { q: "Which facts should an event poster give?", a: "What, where and when", w: ["Your name, age and school", "Colour, size and font", "None, just pictures"], hint: "What's on, where is it and when is it?" },
                { q: "Which is easiest to read?", a: "Dark text on a light background", w: ["Yellow text on white", "Red text on green", "Grey text on grey"], hint: "You want lots of difference between the text and the background." }
              ]
            },
            {
              id: "m2", type: "poster", title: "Make your poster", e: ["Express", "Evaluate", "Exhibit"],
              prompt: "Make a poster for an event. Fill in each part, then check it.",
              events: [
                { name: "Games night", head: "GAMES NIGHT", pics: ["🎮", "🕹️", "🏆", "🎲"] },
                { name: "Football match", head: "BIG MATCH", pics: ["⚽", "🥅", "🏆", "👟"] },
                { name: "Film night", head: "FILM NIGHT", pics: ["🎬", "🍿", "🎥", "⭐"] },
                { name: "Bake sale", head: "BAKE SALE", pics: ["🧁", "🍪", "🍰", "🍩"] }
              ],
              themes: [
                { name: "Night", bg: "#1d1650", fg: "#FFD23F" },
                { name: "Sunny", bg: "#FFD23F", fg: "#1d1650" },
                { name: "Clean", bg: "#ffffff", fg: "#222222" },
                { name: "Ocean", bg: "#0b7285", fg: "#ffffff" },
                { name: "Lemon", bg: "#ffffff", fg: "#ffe066" },
                { name: "Clash", bg: "#2f9e44", fg: "#e03131" }
              ]
            },
            {
              id: "m3", type: "spot", title: "Spot the poster mistakes", e: ["Evaluate"], frame: "poster",
              prompt: "This poster has some problems. Find them.",
              win: "Sharp eyes! Now you know what to avoid on your own posters.",
              flags: [
                { id: "small", label: "Headline too small", why: "Nobody will see it from across the room. Headlines should be big and bold." },
                { id: "pale", label: "Hard to read colours", why: "Yellow on white is really hard to read. Dark text on a light background works best." },
                { id: "date", label: "Wrong date", why: "There's no 31st of February! Always check your facts." },
                { id: "spell", label: "Spelling mistake", why: "Evryone should be everyone. Always check your spelling." },
                { id: "clutter", label: "Too many pictures", why: "Lots of little pictures look messy. One or two good ones are better." }
              ],
              parts: [
                { role: "tiny", text: "games night", flag: "small" },
                { role: "clutter", text: "🎮🍕🎉🎈🎁🎲🏆🎧🍩⭐🎮🍕🎉", flag: "clutter" },
                { role: "pale", text: "Free pizza and prizes for the winners!", flag: "pale" },
                { role: "line", text: "📍 In the main hall" },
                { role: "line", text: "📅 Friday 31st February", flag: "date" },
                { role: "line", text: "⏰ 6pm to 8pm" },
                { role: "line", text: "Evryone welcome. Bring a friend!", flag: "spell" }
              ],
              counts: { chilled: 3, normal: 4, spicy: 5 }
            }
          ],
          side: {
            id: "side", type: "practical", title: "Make it for real", e: ["Express", "Exhibit"],
            intro: "Make a real poster on your laptop. Tick each step when you've done it.",
            steps: [
              "Open Word or PowerPoint and start a blank page.",
              "Type a big headline and make it bold.",
              "Add what, where and when.",
              "Insert one good picture.",
              "Check your spelling, then save it in your Level Up folder."
            ],
            introTouch: "Make a real poster on your phone or tablet. Tick each step when you've done it.",
            stepsTouch: [
              "Open a document, slides or design app.",
              "Type a big headline and make it bold.",
              "Add what, where and when.",
              "Add one good picture.",
              "Check your spelling, then save it."
            ],
            done: "I made my poster"
          }
        },
        {
          id: "w3l3", title: "Lights, camera", icon: "🎬",
          missions: [
            {
              id: "m1", type: "watch", title: "Making a short video", e: ["Express"],
              video: "clips/w3l3-m1.mp4", poster: "clips/w3l3-m1.jpg",
              cards: [
                { pic: "🎬⏱️", text: "A good short video tells one simple story. 15 seconds is plenty." },
                { pic: "📝", text: "Plan it first with a STORYBOARD. It's a row of boxes showing each shot in order." },
                { pic: "🔭🔍", text: "Mix up your shots. A WIDE shot shows the whole scene. A CLOSE-UP shows the detail." },
                { pic: "✂️🔤🎵", text: "Then edit it. TRIM off the boring bits, and add a title and some music." },
                { pic: "🙋", text: "Always ask before you film someone. Never share faces, names or where you are online." },
                { pic: "💾", text: "When it's finished, EXPORT it. That turns your project into a video file, like an MP4, that you can share." }
              ],
              questions: [
                { q: "A storyboard is...", a: "A plan of your shots, in order", w: ["A board for surfing", "The last scene", "A type of camera"], hint: "You make it before you film." },
                { q: "Which shot shows lots of detail?", a: "🔍 A close-up", w: ["🔭 A wide shot", "⬛ A black screen", "🎵 The music"], hint: "Close means near." },
                { q: "Trimming a clip means...", a: "Cutting off the bits you don't want", w: ["Making it louder", "Adding a filter", "Sending it to a friend"], hint: "Like trimming a hedge." }
              ]
            },
            {
              id: "m2", type: "order", title: "Storyboard it", e: ["Express"],
              prompt: "Put the shots in order to tell the story.",
              hint: "What happens first? What happens next?",
              sets: [
                { name: "Penalty!", cards: [
                  { t: "Title: PENALTY!", pic: "🔤" },
                  { t: "Wide shot: the goal and the keeper", pic: "🥅" },
                  { t: "Close-up: the ball on the spot", pic: "⚽" },
                  { t: "The run-up and the shot", pic: "🏃" },
                  { t: "The ball hits the back of the net", pic: "💥" },
                  { t: "The end: GOAL!", pic: "🎉" }
                ] },
                { name: "Making toast", cards: [
                  { t: "Title: HOW TO MAKE TOAST", pic: "🔤" },
                  { t: "Wide shot: the kitchen, the bread and the toaster", pic: "🍞" },
                  { t: "Close-up: the bread going into the toaster", pic: "⬇️" },
                  { t: "The toast pops up", pic: "⬆️" },
                  { t: "Spreading the butter", pic: "🧈" },
                  { t: "The end: the first bite", pic: "😋" }
                ] },
                { name: "Grow a sunflower", cards: [
                  { t: "Title: GROW A SUNFLOWER", pic: "🔤" },
                  { t: "Wide shot: a pot of soil on the windowsill", pic: "🌿" },
                  { t: "Close-up: pushing the seed into the soil", pic: "🌰" },
                  { t: "Watering the pot", pic: "💧" },
                  { t: "Sped up: the shoot grows", pic: "🌱" },
                  { t: "The end: a giant sunflower", pic: "🌻" }
                ] }
              ],
              counts: { chilled: 4, normal: 5, spicy: 6 }
            },
            {
              id: "m3", type: "quiz", title: "Video know-how", e: ["Express", "Exchange"],
              questions: [
                { q: "Your video is 2 minutes long but it should be 15 seconds. What do you do?", a: "Trim it", w: ["Rotate it", "Print it", "Make it brighter"], hint: "Cut off the bits you don't need." },
                { q: "What does EXPORT do?", a: "Turns your project into a video file", w: ["Deletes the video", "Plays some music", "Opens the camera"], hint: "It's the very last step." },
                { q: "Which one is a video file?", a: "goal.mp4", w: ["goal.jpg", "goal.docx", "goal.xlsx"], hint: "MP4 is for video." },
                { q: "Before you film a friend, you should...", a: "Ask if it's OK", w: ["Film them secretly", "Post it straight away", "Tag their school"], hint: "Would you want to be filmed without being asked?" },
                { q: "Can you use any song you like in a video you post online?", a: "No, most songs are protected by copyright", w: ["Yes, if it's on the radio", "Yes, if you like it", "Yes, if it's quiet"], hint: "Songs belong to the people who made them." },
                { q: "A transition is...", a: "The effect between two clips", w: ["The title at the start", "How loud the music is", "The camera battery"], hint: "It takes you from one clip to the next.", spicy: true },
                { q: "Frame rate means...", a: "How many pictures are shown each second", w: ["The size of the frame", "How loud it is", "The colour of the video"], hint: "A video is lots of pictures shown really fast.", spicy: true }
              ]
            }
          ],
          side: {
            id: "side", type: "practical", title: "Make a 15-second video", e: ["Express", "Exhibit"],
            intro: "Make a real 15-second video. Film objects, not people. Tick each step when you've done it.",
            steps: [
              "Plan 3 to 5 shots in a storyboard. Draw them or write them down.",
              "Film each shot. Film objects, not faces.",
              "Open a video editor and add your clips in order.",
              "Trim it to about 15 seconds and add a title.",
              "Export it and save it in your Level Up folder."
            ],
            introTouch: "Make a real 15-second video. Film objects, not people. Tick each step when you've done it.",
            stepsTouch: [
              "Plan 3 to 5 shots in a storyboard. Draw them or write them down.",
              "Film each shot with the camera app. Film objects, not faces.",
              "Open a video editing app and add your clips in order.",
              "Trim it to about 15 seconds and add a title.",
              "Export it and save it to your device."
            ],
            done: "I made my video"
          }
        },
        {
          id: "w3boss", title: "Pixel Boss", icon: "🌫️", boss: true,
          bossName: "The Blur",
          missions: [
            {
              id: "m1", type: "boss", title: "Beat The Blur", e: ["Express", "Evaluate"],
              counts: { chilled: 6, normal: 9, spicy: 12 },
              questions: [
                { q: "The tiny squares that make up a digital image are called...", a: "Pixels", w: ["Bytes", "Bricks", "Folders"], hint: "Pic + el." },
                { q: "Which tool cuts away the edges of a photo?", a: "✂️ Crop", w: ["🔄 Rotate", "↔️ Flip", "☀️ Brightness"], hint: "Think scissors." },
                { q: "A photo is on its side. You should...", a: "Rotate it", w: ["Crop it", "Print it", "Make it darker"], hint: "Turn it round." },
                { q: "Flip makes a picture...", a: "Face the other way, like a mirror", w: ["Turn upside down", "Get bigger", "Go black and white"], hint: "Like looking in a mirror." },
                { q: "Before you use a photo from the internet, you should...", a: "Check you're allowed to use it", w: ["Crop out the name", "Change the colours", "Just use it"], hint: "Photos belong to the person who took them." },
                { q: "A poster's AUDIENCE is...", a: "The people it's for", w: ["The person who made it", "The font", "The printer"], hint: "Who will read it?" },
                { q: "Which colours are easiest to read?", a: "Dark text on a light background", w: ["Yellow text on white", "Red text on green", "Grey text on grey"], hint: "Lots of difference between them." },
                { q: "Every event poster needs...", a: "What, where and when", w: ["Lots of tiny pictures", "Really small writing", "No headline"], hint: "The key facts." },
                { q: "A storyboard is...", a: "A plan of your shots", w: ["A finished film", "A type of camera", "A video file"], hint: "You make it before you film." },
                { q: "Trimming a video means...", a: "Cutting off the bits you don't need", w: ["Making it louder", "Making it brighter", "Sending it to a friend"], hint: "Like trimming a hedge." },
                { q: "PNG is good for logos because...", a: "It can have a see-through background", w: ["It's always the smallest file", "It can play sound", "It can't be edited"], hint: "No white box around the logo.", spicy: true },
                { q: "Resizing a photo to make it smaller...", a: "Makes the file quicker to send", w: ["Changes what's in it", "Deletes it", "Makes it sharper"], hint: "Fewer pixels, smaller file.", spicy: true },
                { q: "Exporting a video...", a: "Saves it as a file you can share, like an MP4", w: ["Deletes the clips", "Adds music", "Turns it into a photo"], hint: "It's the very last step.", spicy: true }
              ]
            }
          ]
        }
      ]
    },
    {
      id: "w4", num: 4, name: "Numbers", icon: "📊", colour: "#FF9F43", status: "open",
      ocn: "Spreadsheet Software", code: ["🌈", "🍕", "🐶"],
      intro: "League tables, budgets and your first formulas.",
      // What pupils can do by the end of the world: 2 "I can" statements per level
      learnt: [
        { lv: "w4l1", t: "I can find a cell by its name, like B3." },
        { lv: "w4l1", t: "I can tell text, numbers and formulas apart." },
        { lv: "w4l2", t: "I can sort a table so the biggest comes first." },
        { lv: "w4l2", t: "I can make a bar chart and read it." },
        { lv: "w4l3", t: "I can write formulas that add and take away." },
        { lv: "w4l3", t: "I can use SUM to add up a list of numbers." }
      ],
      career: {
        title: "Event Planner", icon: "📋", app: "Microsoft Excel", e: ["Explore", "Express", "Exhibit"],
        brief: "Your class has £100 for an end-of-term trip. Plan the budget in Excel.",
        steps: [
          "Open Excel and start a blank workbook.",
          "In A1 type Item. In B1 type Cost.",
          "List 5 things you need in column A and their costs in column B.",
          "In A7 type Total. In B7 type =SUM(B2:B6) and press Enter.",
          "Change one cost and watch the total change.",
          "Save it as Trip budget in your Level Up folder."
        ],
        stepsTouch: [
          "Open the Excel app and start a blank workbook.",
          "In A1 type Item. In B1 type Cost.",
          "List 5 things you need in column A and their costs in column B.",
          "In A7 type Total. In B7 type =SUM(B2:B6).",
          "Change one cost and watch the total change.",
          "Save it as Trip budget."
        ],
        stretch: [
          "In A8 type Budget and in B8 type 100. In B9 work out what's left with =B8-B7.",
          "Select your items and costs, then add a bar chart with Insert, then Chart."
        ]
      },
      levels: [
        {
          id: "w4l1", title: "Cell spotter", icon: "🔢",
          missions: [
            {
              id: "m1", type: "watch", title: "What is a spreadsheet?", e: ["Explore"],
              video: "clips/w4l1-m1.mp4", poster: "clips/w4l1-m1.jpg",
              cards: [
                { pic: "📊", text: "A SPREADSHEET is a grid for working with numbers. It can do the sums for you." },
                { pic: "⬇️🔤", text: "COLUMNS go down. Each one has a letter: A, B, C and so on." },
                { pic: "➡️🔢", text: "ROWS go across. Each one has a number: 1, 2, 3 and so on." },
                { pic: "🟩", text: "Each box is a CELL. Its name is its column letter, then its row number, like B3." },
                { pic: "✍️", text: "A cell can hold text, a number or a formula." },
                { pic: "🏆💷", text: "People use spreadsheets for league tables, budgets, wages, scores and lots more." }
              ],
              questions: [
                { q: "The boxes in a spreadsheet are called...", a: "Cells", w: ["Bricks", "Pixels", "Windows"], hint: "Like the cells in a honeycomb." },
                { q: "Columns are named with...", a: "Letters", w: ["Numbers", "Colours", "Emojis"], hint: "A, B, C..." },
                { q: "What is the name of the cell in column C, row 2?", a: "C2", w: ["2C", "CC", "B2"], hint: "Letter first, then the number." }
              ]
            },
            {
              id: "m2", type: "sheet", title: "Find the cell", e: ["Explore"],
              prompt: "This is a pretend spreadsheet for a snack shop. Do each job.",
              grid: [
                ["Snack", "Price", "Sold"],
                ["Crisps", 0.8, 12],
                ["Chocolate", 1.2, 9],
                ["Juice", 1, 15],
                ["Apple", 0.5, 4],
                ["Toast", 0.6, 7],
                ["Banana", 0.4, null]
              ],
              money: ["B"],
              tasks: [
                { k: "tap" },
                { k: "find" },
                { k: "type", ref: "C7", value: 6, ask: "The shop sold 6 bananas. Type 6 into cell C7, then press Enter." },
                { k: "read" },
                { k: "tap" }
              ],
              counts: { chilled: 3, normal: 4, spicy: 5 }
            },
            {
              id: "m3", type: "sort", title: "Text, number or formula?", e: ["Explore"],
              prompt: "What kind of data is in each cell?",
              hint: "Formulas always start with =. Numbers are just digits. Everything else is text.",
              buckets: [
                { id: "text", label: "Text", pic: "🔤", sub: "words" },
                { id: "num", label: "Number", pic: "🔢", sub: "just a number" },
                { id: "formula", label: "Formula", pic: "🧮", sub: "starts with =" }
              ],
              cards: [
                { t: "Crisps", pic: "🟩", b: "text" }, { t: "12", pic: "🟩", b: "num" }, { t: "=B2+B3", pic: "🟩", b: "formula" },
                { t: "Tuesday", pic: "🟩", b: "text" }, { t: "3.50", pic: "🟩", b: "num" }, { t: "=SUM(A1:A5)", pic: "🟩", b: "formula" },
                { t: "Lightning Lions", pic: "🟩", b: "text" }, { t: "100", pic: "🟩", b: "num" }, { t: "=C2*2", pic: "🟩", b: "formula" },
                { t: "Total", pic: "🟩", b: "text" }, { t: "7", pic: "🟩", b: "num" }, { t: "=B7-B6", pic: "🟩", b: "formula" }
              ],
              counts: { chilled: 6, normal: 9, spicy: 12 }
            }
          ],
          side: {
            id: "side", type: "match", title: "Spreadsheet words", e: ["Explore"], ask: "What does {a} mean?",
            prompt: "Match each word to what it means.",
            hint: "Think about the snack shop spreadsheet.",
            pairs: [
              { a: "Cell", b: "🟩 One box in the grid" },
              { a: "Column", b: "⬇️ Cells going down, named with a letter" },
              { a: "Row", b: "➡️ Cells going across, named with a number" },
              { a: "Cell reference", b: "📍 A cell's name, like B3" },
              { a: "Formula", b: "🧮 A sum that starts with =" },
              { a: "Sort", b: "🔃 Put the rows in order" },
              { a: "Chart", b: "📊 A picture of the numbers" },
              { a: "Data", b: "🗂️ The facts and numbers you put in" }
            ],
            counts: { chilled: 4, normal: 6, spicy: 8 }
          }
        },
        {
          id: "w4l2", title: "League table", icon: "🏆",
          missions: [
            {
              id: "m1", type: "watch", title: "Sorting and charts", e: ["Explore", "Evaluate"],
              video: "clips/w4l2-m1.mp4", poster: "clips/w4l2-m1.jpg",
              cards: [
                { pic: "🏆⚽", text: "A league table is a spreadsheet. Each row is a team. Each column is a fact about the team." },
                { pic: "🔃", text: "SORT puts the rows in order. Sort points from largest to smallest and the top team comes first." },
                { pic: "🔤", text: "You can sort text too. A to Z puts names in alphabetical order." },
                { pic: "📊", text: "A CHART turns numbers into a picture, so you can compare them at a glance." },
                { pic: "📏", text: "In a bar chart, the longest bar shows the biggest number." },
                { pic: "🏷️", text: "Every chart needs a title and labels, so people know what it shows." }
              ],
              questions: [
                { q: "You sort the points from largest to smallest. Who comes first?", a: "The team with the most points", w: ["The team with the fewest points", "The team with the longest name", "A random team"], hint: "Largest first." },
                { q: "A chart is...", a: "A picture of the numbers", w: ["A list of names", "A type of cell", "A spelling check"], hint: "It turns numbers into a picture." },
                { q: "In a bar chart, the longest bar shows...", a: "The biggest number", w: ["The smallest number", "The first name", "The newest team"], hint: "More means longer." }
              ]
            },
            {
              id: "m2", type: "sheet", title: "Sort the league", e: ["Explore", "Evaluate"],
              prompt: "This is a pretend league table. Do each job.",
              grid: [
                ["Team", "Won", "Drawn", "Points"],
                ["Rocket Rovers", 3, 2, 11],
                ["Lightning Lions", 5, 1, 16],
                ["Pixel Pandas", 2, 4, 10],
                ["Turbo Tigers", 4, 3, 15],
                ["Galaxy Geckos", 1, 1, 4],
                ["Thunder Wolves", 4, 0, 12]
              ],
              tools: ["sort", "chart"],
              tasks: [
                { k: "sort", col: "D", dir: "desc", ask: "Sort the league by Points, largest first.", hint: "Pick any cell in the Points column, then press Sort largest first." },
                { k: "read", ref: "A2", ask: "Who is top of the league now?", hint: "Look at the first team, just under the headings." },
                { k: "chart", col: "D", ask: "Make a bar chart of the Points." },
                { k: "read", ref: "A7", ask: "Look at the chart. Which team has the shortest bar?", hint: "Find the shortest orange bar." },
                { k: "sort", col: "A", dir: "asc", ask: "Now sort the teams by name, A to Z." }
              ],
              counts: { chilled: 3, normal: 4, spicy: 5 }
            },
            {
              id: "m3", type: "quiz", title: "Charts and sorting", e: ["Explore", "Evaluate"],
              questions: [
                { q: "To put the top team first, you sort the points...", a: "Largest to smallest", w: ["Smallest to largest", "A to Z", "By colour"], hint: "The top team has the most points." },
                { q: "To put names in alphabetical order, you sort...", a: "A to Z", w: ["Z to A", "Largest to smallest", "By length"], hint: "Like a dictionary." },
                { q: "Every chart should have...", a: "A title and labels", w: ["Lots of colours", "No numbers", "A password"], hint: "So people know what it shows." },
                { q: "Which chart is best for comparing the points of six teams?", a: "📊 Bar chart", w: ["🥧 Pie chart", "📈 Line graph", "🗺️ Map"], hint: "Bars side by side are easy to compare." },
                { q: "Which chart shows parts of a whole, like how you spend your day?", a: "🥧 Pie chart", w: ["📊 Bar chart", "📈 Line graph", "🗺️ Map"], hint: "Think of slices." },
                { q: "Which chart shows how something changes over time?", a: "📈 Line graph", w: ["🥧 Pie chart", "📊 Bar chart", "🗺️ Map"], hint: "Like the temperature each day.", spicy: true },
                { q: "Before you sort a table, you should select...", a: "The whole table, so each row stays together", w: ["Just one cell in another table", "Nothing at all", "Only the chart"], hint: "You don't want teams mixed up with the wrong points.", spicy: true }
              ]
            }
          ],
          side: {
            id: "side", type: "order", title: "Top of the league", e: ["Explore"], setIcon: "🏆",
            prompt: "Put the teams in order. Most points first.",
            hint: "Find the biggest number of points first.",
            sets: [
              { name: "Group A", cards: [
                { t: "Lightning Lions: 16 points", pic: "🦁" },
                { t: "Turbo Tigers: 15 points", pic: "🐯" },
                { t: "Thunder Wolves: 12 points", pic: "🐺" },
                { t: "Rocket Rovers: 11 points", pic: "🚀" },
                { t: "Pixel Pandas: 10 points", pic: "🐼" },
                { t: "Galaxy Geckos: 4 points", pic: "🦎" }
              ] },
              { name: "Group B", cards: [
                { t: "Sky Eagles: 21 points", pic: "🦅" },
                { t: "Dolphin Dashers: 18 points", pic: "🐬" },
                { t: "Shark Attack: 17 points", pic: "🦈" },
                { t: "Busy Bees: 9 points", pic: "🐝" },
                { t: "Turtle Power: 6 points", pic: "🐢" },
                { t: "Spiky Hogs: 2 points", pic: "🦔" }
              ] },
              { name: "Group C", cards: [
                { t: "Fox United: 19 points", pic: "🦊" },
                { t: "Owl City: 14 points", pic: "🦉" },
                { t: "Dragon FC: 13 points", pic: "🐉" },
                { t: "Snake Athletic: 11 points", pic: "🐍" },
                { t: "Bear Town: 8 points", pic: "🐻" },
                { t: "Frog Rovers: 3 points", pic: "🐸" }
              ] }
            ],
            counts: { chilled: 4, normal: 5, spicy: 6 }
          }
        },
        {
          id: "w4l3", title: "Budget boss", icon: "💷",
          missions: [
            {
              id: "m1", type: "watch", title: "Your first formulas", e: ["Explore"],
              video: "clips/w4l3-m1.mp4", poster: "clips/w4l3-m1.jpg",
              cards: [
                { pic: "🧮", text: "A FORMULA does a sum for you. Every formula starts with an equals sign: =" },
                { pic: "➕➖✖️➗", text: "Use + to add and - to take away. Use * to times and / to divide." },
                { pic: "📍", text: "Use cell names, not numbers. =B2+B3 adds whatever is in B2 and B3." },
                { pic: "🔄", text: "Change a number and the answer updates by itself. That's the magic of spreadsheets." },
                { pic: "➕", text: "SUM adds up a whole range. =SUM(B2:B5) adds every cell from B2 to B5." },
                { pic: "💷", text: "A BUDGET shows how much you can spend and what you spend it on, so you know what's left." }
              ],
              questions: [
                { q: "Every formula starts with...", a: "=", w: ["+", "#", "?"], hint: "The equals sign." },
                { q: "Which sign means times in a spreadsheet?", a: "*", w: ["x", "+", "/"], hint: "It's the star." },
                { q: "=SUM(B2:B5) adds up...", a: "Every cell from B2 to B5", w: ["Just B2 and B5", "The whole spreadsheet", "Column A"], hint: "The colon means to." }
              ]
            },
            {
              id: "m2", type: "sheet", title: "Party budget", e: ["Explore", "Express"],
              prompt: "You have £50 for an end-of-term party. Use formulas to check the budget.",
              grid: [
                ["Item", "Cost"],
                ["Pizza", 12],
                ["Drinks", 6],
                ["Prizes", 10],
                ["Balloons", 3],
                ["Total", null],
                ["Budget", 50],
                ["Left", null],
                ["Biggest", null]
              ],
              money: ["B"],
              tasks: [
                { k: "formula", ref: "B6", want: "=B2+B3+B4+B5", ask: "In B6, add up all the costs. Type =B2+B3+B4+B5 and press Enter.", askHard: "In B6, add up all the costs with a formula." },
                { k: "change", ref: "B2", value: 15, watch: "B6", ask: "Pizza now costs £15. Change B2 to 15 and watch the total." },
                { k: "formula", ref: "B8", want: "=B7-B6", ask: "How much is left? In B8 type =B7-B6 and press Enter.", askHard: "In B8, work out how much money is left." },
                { k: "formula", ref: "B6", want: "=SUM(B2:B5)", needs: "SUM", ask: "SUM is quicker. In B6 type =SUM(B2:B5) and press Enter.", askHard: "Use SUM in B6 to add up B2 to B5." },
                { k: "formula", ref: "B9", want: "=MAX(B2:B5)", needs: "MAX", ask: "In B9, find the biggest cost. Type =MAX(B2:B5) and press Enter.", askHard: "In B9, use MAX to find the biggest cost." }
              ],
              counts: { chilled: 3, normal: 4, spicy: 5 }
            },
            {
              id: "m3", type: "sort", title: "Will it work?", e: ["Evaluate"],
              prompt: "Will each formula work?",
              hint: "Does it start with =? Does it use * to times and / to divide? Are the brackets and the colon right?",
              buckets: [
                { id: "yes", label: "Will work", pic: "✅", sub: "" },
                { id: "no", label: "Won't work", pic: "❌", sub: "" }
              ],
              cards: [
                { t: "=B2+B3", pic: "🧮", b: "yes" }, { t: "B2+B3", pic: "🧮", b: "no" },
                { t: "=SUM(B2:B5)", pic: "🧮", b: "yes" }, { t: "=B2xB3", pic: "🧮", b: "no" },
                { t: "=B2*B3", pic: "🧮", b: "yes" }, { t: "=SUM(B2 B5)", pic: "🧮", b: "no" },
                { t: "=B7-B6", pic: "🧮", b: "yes" }, { t: "=B2+", pic: "🧮", b: "no" },
                { t: "=B2/2", pic: "🧮", b: "yes" }, { t: "SUM(B2:B5)", pic: "🧮", b: "no" },
                { t: "=MAX(B2:B5)", pic: "🧮", b: "yes" }, { t: "=B2÷2", pic: "🧮", b: "no" }
              ],
              counts: { chilled: 6, normal: 8, spicy: 12 }
            }
          ],
          side: {
            id: "side", type: "sheet", title: "Points machine", e: ["Explore", "Express"],
            prompt: "Make the spreadsheet work out the league points for you.",
            grid: [
              ["Team", "Won", "Drawn", "Points"],
              ["Rocket Rovers", 3, 2, null],
              ["Lightning Lions", 5, 1, null],
              ["Pixel Pandas", 2, 4, null],
              ["Turbo Tigers", 4, 3, null]
            ],
            tools: ["fill", "sort"],
            tasks: [
              { k: "formula", ref: "D2", want: "=B2*3+C2", ask: "A win is 3 points and a draw is 1. In D2 type =B2*3+C2 and press Enter.", askHard: "In D2, work out the points. A win is 3 points and a draw is 1." },
              { k: "fill", ref: "D2", to: 5, ask: "Copy the formula down. Pick D2, then press Fill down." },
              { k: "sort", col: "D", dir: "desc", ask: "Sort by Points, largest first." },
              { k: "read", ref: "A2", ask: "Who won the league?", hint: "Look at the first team, just under the headings." }
            ]
          }
        },
        {
          id: "w4boss", title: "Numbers Boss", icon: "🧮", boss: true,
          bossName: "The Cruncher",
          missions: [
            {
              id: "m1", type: "boss", title: "Beat The Cruncher", e: ["Explore", "Evaluate"],
              counts: { chilled: 6, normal: 9, spicy: 12 },
              questions: [
                { q: "A box in a spreadsheet is called a...", a: "Cell", w: ["Pixel", "Folder", "Window"], hint: "Every box has a name like B3." },
                { q: "Columns are named with...", a: "Letters", w: ["Numbers", "Colours", "Shapes"], hint: "A, B, C..." },
                { q: "The cell in column D, row 4 is called...", a: "D4", w: ["4D", "DD", "C4"], hint: "Letter first, then number." },
                { q: "Every formula starts with...", a: "=", w: ["+", "*", "£"], hint: "The equals sign." },
                { q: "Which formula adds B2 and B3?", a: "=B2+B3", w: ["B2+B3", "=B2xB3", "=B2-B3"], hint: "Start with = and use +." },
                { q: "Which sign means times?", a: "*", w: ["x", "/", "-"], hint: "It's the star." },
                { q: "=SUM(A1:A4) adds up...", a: "A1, A2, A3 and A4", w: ["Just A1 and A4", "Column B", "Nothing"], hint: "The colon means to." },
                { q: "You change a number. The formula's answer...", a: "Updates by itself", w: ["Stays the same", "Gets deleted", "Turns red"], hint: "That's the magic of spreadsheets." },
                { q: "To put the top team first, sort the points...", a: "Largest to smallest", w: ["Smallest to largest", "A to Z", "By colour"], hint: "The top team has the most." },
                { q: "A chart turns numbers into...", a: "A picture", w: ["A sound", "A password", "A video"], hint: "Bars, slices or lines." },
                { q: "Which formula finds the biggest number in B2 to B6?", a: "=MAX(B2:B6)", w: ["=MIN(B2:B6)", "=SUM(B2:B6)", "=BIG(B2:B6)"], hint: "Max is short for maximum.", spicy: true },
                { q: "=AVERAGE(B2:B5) works out...", a: "The mean of B2 to B5", w: ["The total of B2 to B5", "The biggest of B2 to B5", "How many cells there are"], hint: "Add them up and share them out.", spicy: true },
                { q: "When you fill a formula down, the cell names...", a: "Change to match each row", w: ["Stay exactly the same", "Get deleted", "Turn into letters"], hint: "=B2+C2 becomes =B3+C3 on the next row.", spicy: true }
              ]
            }
          ]
        }
      ]
    },
    {
      id: "w5", num: 5, name: "Code & AI", icon: "🤖", colour: "#C77DFF", status: "open",
      ocn: "Coding and programming", body: "AQA Unit Award Scheme", code: ["🍕", "🎮", "⚽"],
      intro: "Think like a robot, code a robot, then find out how AI really learns.",
      // What pupils can do by the end of the world: 2 "I can" statements per level
      learnt: [
        { lv: "w5l1", t: "I can put steps in the right order to make an algorithm." },
        { lv: "w5l1", t: "I can find and fix bugs in a set of instructions." },
        { lv: "w5l2", t: "I can code a robot by snapping blocks together." },
        { lv: "w5l2", t: "I can use a loop to repeat steps." },
        { lv: "w5l3", t: "I know that AI learns from examples." },
        { lv: "w5l3", t: "I know AI can be wrong, so I check its answers." }
      ],
      career: {
        title: "AI Prompt Engineer", icon: "🧠", app: "Adobe Express (Generate image)", e: ["Explore", "Express", "Evaluate"],
        brief: "A games company wants ideas for a new game character. Use AI to make them, then check its work.",
        teacherNote: "Check Generate image is switched on for pupil accounts. If it isn't, run the job on the board with your account and let pupils write the prompts.",
        steps: [
          "Open Adobe Express and find Generate image.",
          "Type a short prompt, like a robot playing football.",
          "Make your prompt better. Add a colour, a place and a style, like cartoon. Generate again.",
          "Compare the pictures. Which is best, and why?",
          "Check for AI mistakes, like extra fingers or messy writing.",
          "Download your best one and save it in your Level Up folder."
        ],
        stepsTouch: [
          "Open the Adobe Express app and find Generate image.",
          "Type a short prompt, like a robot playing football.",
          "Make your prompt better. Add a colour, a place and a style, like cartoon. Generate again.",
          "Compare the pictures. Which is best, and why?",
          "Check for AI mistakes, like extra fingers or messy writing.",
          "Download your best one and save it to your device."
        ],
        stretch: [
          "Put your picture on a poster with the words Made with AI, so people know.",
          "Write down one way AI pictures could be used to trick people."
        ]
      },
      levels: [
        {
          id: "w5l1", title: "Think like a robot", icon: "📝",
          missions: [
            {
              id: "m1", type: "watch", title: "What is coding?", e: ["Explore"],
              video: "clips/w5l1-m1.mp4", poster: "clips/w5l1-m1.jpg",
              cards: [
                { pic: "💻", text: "Computers can't think for themselves. They follow instructions called CODE." },
                { pic: "📝", text: "An ALGORITHM is a list of steps to do a job, like a recipe." },
                { pic: "🔢", text: "The order matters. Shoes on, then socks? That's a bug!" },
                { pic: "🐞", text: "A BUG is a mistake in code. DEBUGGING means finding it and fixing it." },
                { pic: "🔁", text: "A LOOP repeats steps, like jump 10 times." },
                { pic: "🚦", text: "Code runs phones, games, cars and even traffic lights." }
              ],
              questions: [
                { q: "An algorithm is...", a: "A list of steps to do a job", w: ["A type of robot", "A computer screen", "A video game"], hint: "Like a recipe." },
                { q: "A bug is...", a: "A mistake in code", w: ["A virus from a website", "A type of mouse", "A fast computer"], hint: "Something that makes code go wrong." },
                { q: "Debugging means...", a: "Finding and fixing mistakes", w: ["Deleting all your code", "Buying a new computer", "Turning it off"], hint: "De means taking away." }
              ]
            },
            {
              id: "m2", type: "order", title: "Write the algorithm", e: ["Explore", "Express"], setIcon: "📝",
              prompt: "Put the steps in the right order so a robot could follow them.",
              hint: "What has to happen first? What comes next?",
              sets: [
                { name: "Save your work", cards: [
                  { t: "Click File", pic: "📁" },
                  { t: "Click Save As", pic: "💾" },
                  { t: "Pick your Level Up folder", pic: "🗂️" },
                  { t: "Type a name for the file", pic: "⌨️" },
                  { t: "Click Save", pic: "✅" },
                  { t: "Check it's in the folder", pic: "🔍" }
                ] },
                { name: "Send an email", cards: [
                  { t: "Open your email", pic: "📧" },
                  { t: "Click New", pic: "➕" },
                  { t: "Type the email address", pic: "⌨️" },
                  { t: "Add a subject", pic: "🏷️" },
                  { t: "Write your message", pic: "✍️" },
                  { t: "Click Send", pic: "📤" }
                ] },
                { name: "Brush your teeth", cards: [
                  { t: "Pick up your toothbrush", pic: "🦷" },
                  { t: "Put toothpaste on it", pic: "🧴" },
                  { t: "Brush for 2 minutes", pic: "⏱️" },
                  { t: "Spit", pic: "💦" },
                  { t: "Rinse your brush", pic: "🚿" },
                  { t: "Put it away", pic: "✅" }
                ] }
              ],
              counts: { chilled: 4, normal: 5, spicy: 6 }
            },
            {
              id: "m3", type: "spot", title: "Find the bugs", e: ["Evaluate"], frame: "code", found: "🐞 Bugs found",
              prompt: "A robot chef wrote this algorithm for a jam sandwich. Find the bugs.",
              tip: "Read each line like a robot would. {Tap} the lines with bugs.",
              win: "Bugs squashed! You think like a real coder.",
              flags: [
                { id: "number", label: "Wrong number", why: "A sandwich needs 2 slices, not 3. Computers do exactly what you tell them." },
                { id: "place", label: "Wrong place", why: "The jam goes on the bread, not the table!" },
                { id: "order", label: "Wrong order", why: "You can't eat it yet. The slices aren't together!" },
                { id: "loop", label: "Never-ending loop", why: "Forever never stops! A loop needs an end, like repeat 10 times." },
                { id: "typo", label: "Typo", why: "Knfe should be knife. A computer can't guess what you meant." }
              ],
              parts: [
                { role: "line", text: "1. Get 3 slices of bread.", flag: "number" },
                { role: "line", text: "2. Open the jam jar." },
                { role: "line", text: "3. Spread the jam on the table.", flag: "place" },
                { role: "line", text: "4. Put the lid back on the jar." },
                { role: "line", text: "5. Eat the sandwich.", flag: "order" },
                { role: "line", text: "6. Put the slices together." },
                { role: "line", text: "7. Repeat forever: take a bite.", flag: "loop" },
                { role: "line", text: "8. Wash the knfe.", flag: "typo" },
                { role: "line", text: "9. Put the plate away." }
              ],
              counts: { chilled: 3, normal: 4, spicy: 5 }
            }
          ],
          side: {
            id: "side", type: "match", title: "Coding words", e: ["Explore"], ask: "What does {a} mean?",
            prompt: "Match each word to what it means.",
            hint: "Think about the robot chef.",
            pairs: [
              { a: "Algorithm", b: "📝 Steps to do a job, in order" },
              { a: "Code", b: "💻 Instructions written for a computer" },
              { a: "Bug", b: "🐞 A mistake in the code" },
              { a: "Debug", b: "🔧 Find and fix mistakes" },
              { a: "Loop", b: "🔁 Repeat some steps" },
              { a: "Sequence", b: "🔢 Steps in the right order" },
              { a: "Run", b: "▶️ Make the computer follow the code" },
              { a: "Program", b: "📦 A set of code that does a job" }
            ],
            counts: { chilled: 4, normal: 6, spicy: 8 }
          }
        },
        {
          id: "w5l2", title: "Code it", icon: "🧱",
          missions: [
            {
              id: "m1", type: "watch", title: "Blocks and robots", e: ["Explore"],
              video: "clips/w5l2-m1.mp4", poster: "clips/w5l2-m1.jpg",
              cards: [
                { pic: "🧱", text: "Block coding lets you build code by snapping blocks together. No typing needed." },
                { pic: "⬆️↩️↪️", text: "Each block is one command, like move forward or turn left." },
                { pic: "▶️", text: "Press Run and the robot follows your blocks in order, from first to last." },
                { pic: "🔁", text: "A LOOP repeats your blocks, so you don't need the same block again and again." },
                { pic: "🐞🔧", text: "If it goes wrong, don't panic. Find the bug, fix it and run it again. Every coder does this." },
                { pic: "🎮", text: "Real coders use block tools like Scratch and MakeCode to make games." }
              ],
              questions: [
                { q: "What does Run do?", a: "Makes the robot follow your code", w: ["Deletes your code", "Saves your code", "Turns off the robot"], hint: "Press it to see what happens." },
                { q: "A loop...", a: "Repeats some blocks", w: ["Deletes some blocks", "Stops the robot", "Changes the colour"], hint: "Round and round." },
                { q: "Your code doesn't work. You should...", a: "Find the bug, fix it and try again", w: ["Give up", "Delete everything", "Blame the robot"], hint: "Every coder does this." }
              ]
            },
            {
              id: "m2", type: "code", title: "Robot maze", e: ["Explore", "Express"],
              prompt: "Code the robot to its battery 🔋.",
              mazes: [
                { rows: ["S..G"], face: "right", hint: "Count the squares to the battery." },
                { rows: ["S.#", "#.#", "#.G"], face: "right", hint: "Go forward, turn right to face down, then turn left at the bottom." },
                { rows: ["S..#", "##.#", "G..#"], face: "right", hint: "After going down, turn right again to face the battery." },
                { rows: ["S...#", "#.#.#", "#.#.G"], face: "right", hint: "Don't go down the first gap. It's a dead end." },
                { rows: ["S#..G", ".#.##", "...##"], face: "down", hint: "Go down, along, up, then along to the battery." }
              ],
              counts: { chilled: 3, normal: 4, spicy: 5 }
            },
            {
              id: "m3", type: "code", title: "Loop it", e: ["Explore", "Evaluate"],
              prompt: "Use Repeat so a few blocks do a lot of work.",
              mazes: [
                { rows: ["S.....G"], face: "right", max: 2, loop: true, ask: "Only 2 blocks allowed! Use Repeat to reach the battery.", hint: "Use 1 Forward block and repeat it 6 times." },
                { rows: ["S...", "###.", "###.", "###G"], face: "right", max: 4, loop: true, ask: "Only 4 blocks allowed. Find the pattern, then repeat it.", hint: "Forward 3 times, then turn right. Repeat it 2 times." },
                { rows: ["S.##", "#..#", "##..", "###G"], face: "right", max: 4, loop: true, ask: "It's a staircase! Only 4 blocks allowed.", hint: "Forward, turn right, forward, turn left. Repeat it 3 times." }
              ],
              counts: { chilled: 2, normal: 2, spicy: 3 }
            }
          ],
          side: {
            id: "side", type: "practical", title: "Code a real game", e: ["Express", "Exhibit"],
            intro: "Make a real game character move in MakeCode Arcade. Tick each step when you've done it.",
            steps: [
              "Open arcade.makecode.com in your browser and start a New Project.",
              "From Sprites, drag set mySprite to sprite of kind Player into on start.",
              "Click the grey square and draw your own character.",
              "From Controller, drag move mySprite with buttons under it.",
              "Test it in the game screen. Move your character with the arrow keys.",
              "Give your project a name and save it."
            ],
            introTouch: "Make a real game character move in MakeCode Arcade. Tick each step when you've done it.",
            stepsTouch: [
              "Open arcade.makecode.com in your browser and start a New Project.",
              "From Sprites, drag set mySprite to sprite of kind Player into on start.",
              "Tap the grey square and draw your own character.",
              "From Controller, drag move mySprite with buttons under it.",
              "Test it in the game screen with the on-screen buttons.",
              "Give your project a name and save it."
            ],
            done: "I coded a game"
          }
        },
        {
          id: "w5l3", title: "Meet the AI", icon: "🧠",
          missions: [
            {
              id: "m1", type: "watch", title: "What is AI?", e: ["Explore", "Exchange"],
              video: "clips/w5l3-m1.mp4", poster: "clips/w5l3-m1.jpg",
              cards: [
                { pic: "🤖", text: "AI stands for Artificial Intelligence. It's software that learns from examples, instead of being told every step." },
                { pic: "🖼️🔍", text: "AI learns by finding patterns in lots and lots of examples." },
                { pic: "⚖️", text: "If the examples are one-sided, the AI learns the wrong thing. This is called BIAS." },
                { pic: "💬", text: "Chatbots use AI to write answers. They can sound sure and still be wrong, or even make things up." },
                { pic: "🎭", text: "AI can make fake photos, voices and videos called deepfakes. If something looks shocking, check it." },
                { pic: "🔒", text: "Never tell a chatbot your address, your school or your passwords. Tell an adult if something feels wrong." }
              ],
              questions: [
                { q: "AI learns by...", a: "Finding patterns in lots of examples", w: ["Guessing randomly", "Reading your mind", "Asking a teacher every time"], hint: "Think about examples." },
                { q: "A chatbot tells you a fact. You should...", a: "Check it somewhere you trust", w: ["Believe it, AI is never wrong", "Share it straight away", "Ask it for your password"], hint: "AI can sound sure and still be wrong." },
                { q: "A deepfake is...", a: "A fake photo, video or voice made with AI", w: ["A very deep swimming pool", "A type of password", "A real news story"], hint: "Fake, made with AI." }
              ]
            },
            {
              id: "m2", type: "train", title: "Teach the robot", e: ["Explore", "Evaluate"],
              prompt: "Robo is an AI that is learning what fruit is. Test it, then teach it better.",
              yes: "Fruit", no: "Not fruit",
              items: [
                { id: "apple", pic: "🍎", name: "Red apple", colour: "red", label: true },
                { id: "straw", pic: "🍓", name: "Strawberry", colour: "red", label: true },
                { id: "cherry", pic: "🍒", name: "Cherries", colour: "red", label: true },
                { id: "broc", pic: "🥦", name: "Broccoli", colour: "green", label: false },
                { id: "bread", pic: "🍞", name: "Bread", colour: "brown", label: false },
                { id: "gapple", pic: "🍏", name: "Green apple", colour: "green", label: true },
                { id: "banana", pic: "🍌", name: "Banana", colour: "yellow", label: true },
                { id: "lemon", pic: "🍋", name: "Lemon", colour: "yellow", label: true },
                { id: "potato", pic: "🥔", name: "Potato", colour: "brown", label: false },
                { id: "pear", pic: "🍐", name: "Pear", colour: "green", label: true },
                { id: "kiwi", pic: "🥝", name: "Kiwi", colour: "green", label: true },
                { id: "pine", pic: "🍍", name: "Pineapple", colour: "yellow", label: true },
                { id: "apple2", pic: "🍎", name: "Another red apple", colour: "red", label: true },
                { id: "straw2", pic: "🍓", name: "More strawberries", colour: "red", label: true }
              ],
              start: ["apple", "straw", "cherry", "broc", "bread"],
              test: ["gapple", "banana", "lemon", "potato"],
              options: ["apple2", "pear", "straw2", "pine", "kiwi"],
              introSay: "Hi! I'm Robo. I learned what fruit is from these examples. Test me!",
              firstSay: "Oops! I only ever saw red fruit, so I decided fruit has to be red.",
              winSay: "I get it now! Fruit can be any colour. Thanks for the better examples.",
              addPrompt: "Teach Robo: tap the examples you think will help it most.",
              hint: "Robo needs to see fruit that isn't red. Try green and yellow fruit."
            },
            {
              id: "m3", type: "spot", title: "Check the chatbot", e: ["Evaluate", "Exchange"], frame: "chat", found: "🚩 Problems found",
              prompt: "This pretend chatbot sounds sure of itself. Find the problems.",
              tip: "It's pretend, so you can't break anything. {Tap} each part that's wrong or unsafe.",
              win: "Great checking! AI is useful, but you're the boss of the facts.",
              flags: [
                { id: "big", label: "Wrong fact", why: "The Earth is much bigger than the Moon. AI can sound sure and still be wrong." },
                { id: "moons", label: "Made-up fact", why: "The Earth only has one Moon. Check facts in a book or on a trusted website." },
                { id: "date", label: "Wrong date", why: "People first walked on the Moon in 1969, not 2019." },
                { id: "source", label: "Fake source", why: "AI sometimes makes up websites that don't exist. Check a link is real before you trust it." },
                { id: "address", label: "Asks for personal info", why: "Never give a chatbot your address, school or passwords." }
              ],
              parts: [
                { role: "you", text: "You: Tell me some facts about the Moon." },
                { role: "bot", text: "AI: The Moon goes round the Earth." },
                { role: "bot", text: "AI: The Moon is bigger than the Earth.", flag: "big" },
                { role: "bot", text: "AI: The Earth has 10 moons.", flag: "moons" },
                { role: "bot", text: "AI: The Moon has no air, so astronauts need space suits." },
                { role: "bot", text: "AI: People first walked on the Moon in 2019.", flag: "date" },
                { role: "bot", text: "AI: Source: www.real-moon-facts-100-percent.com", flag: "source" },
                { role: "bot", text: "AI: Tell me your home address and I'll post you a Moon poster!", flag: "address" },
                { role: "bot", text: "AI: Do you want some more space facts?" }
              ],
              counts: { chilled: 3, normal: 4, spicy: 5 }
            }
          ],
          side: {
            id: "side", type: "sort", title: "AI or not AI?", e: ["Explore", "Evaluate"],
            prompt: "Does it use AI?",
            hint: "AI learns from examples to make guesses. A machine that just does one fixed job doesn't need AI.",
            buckets: [
              { id: "ai", label: "Uses AI", pic: "🤖", sub: "learns from examples" },
              { id: "no", label: "No AI", pic: "🚫", sub: "does one fixed job" }
            ],
            cards: [
              { t: "Music app that suggests songs", pic: "🎵", b: "ai" }, { t: "Calculator", pic: "🧮", b: "no" },
              { t: "Face unlock on a phone", pic: "📱", b: "ai" }, { t: "Torch", pic: "🔦", b: "no" },
              { t: "Chatbot", pic: "💬", b: "ai" }, { t: "Light switch", pic: "💡", b: "no" },
              { t: "Email spam filter", pic: "📧", b: "ai" }, { t: "Paper map", pic: "🗺️", b: "no" },
              { t: "Self-driving car", pic: "🚗", b: "ai" }, { t: "Pencil", pic: "✏️", b: "no" },
              { t: "Photo app that finds pictures of your dog", pic: "🐶", b: "ai" }, { t: "Kettle", pic: "☕", b: "no" }
            ],
            counts: { chilled: 6, normal: 8, spicy: 12 }
          }
        },
        {
          id: "w5boss", title: "Bot Boss", icon: "🤖", boss: true,
          bossName: "The Bot",
          missions: [
            {
              id: "m1", type: "boss", title: "Beat The Bot", e: ["Explore", "Evaluate"],
              counts: { chilled: 6, normal: 9, spicy: 12 },
              questions: [
                { q: "An algorithm is...", a: "A list of steps to do a job", w: ["A type of robot", "A computer screen", "A video game"], hint: "Like a recipe." },
                { q: "A mistake in code is called a...", a: "Bug", w: ["Loop", "Mouse", "Pixel"], hint: "It's also an insect." },
                { q: "Finding and fixing mistakes in code is called...", a: "Debugging", w: ["Looping", "Saving", "Printing"], hint: "Getting the bugs out." },
                { q: "A loop...", a: "Repeats some steps", w: ["Deletes some steps", "Stops the computer", "Turns the screen off"], hint: "Round and round." },
                { q: "A computer follows code...", a: "Exactly as it's written", w: ["However it feels like", "Only on Mondays", "Backwards"], hint: "It can't guess what you meant." },
                { q: "AI stands for...", a: "Artificial Intelligence", w: ["Automatic Internet", "Animal Instinct", "Amazing Ideas"], hint: "Artificial means made by people." },
                { q: "AI learns by...", a: "Finding patterns in lots of examples", w: ["Guessing randomly", "Reading your mind", "Asking a teacher every time"], hint: "Think about Robo." },
                { q: "A chatbot tells you a fact. You should...", a: "Check it somewhere you trust", w: ["Believe it straight away", "Share it with everyone", "Give it your password"], hint: "AI can be wrong." },
                { q: "A chatbot asks for your home address. You...", a: "Don't give it", w: ["Type it in", "Give your school instead", "Give a friend's address"], hint: "Personal info stays private." },
                { q: "A deepfake is...", a: "A fake photo, video or voice made with AI", w: ["A very deep swimming pool", "A type of virus", "A real photo"], hint: "Fake, made with AI." },
                { q: "Robo only saw red fruit, so it thinks green apples aren't fruit. This is called...", a: "Bias", w: ["A loop", "A virus", "A firewall"], hint: "One-sided examples.", spicy: true },
                { q: "Repeat 3 times: forward 1 square. How many squares does the robot move?", a: "3", w: ["1", "6", "0"], hint: "1 square, 3 times.", spicy: true },
                { q: "Before you share a picture made with AI, it's fair to...", a: "Say it was made with AI", w: ["Say you drew it yourself", "Say it's a real photo", "Sell it as your own work"], hint: "Be honest about how it was made.", spicy: true }
              ]
            }
          ]
        }
      ]
    }
  ],

  /* Progress reports: pupils' "Send my progress" emails go to this address.
     Leave it empty and pupils type the address themselves, or set it per laptop in the teacher menu. */
  teacherEmail: "",

  /* ---------------- KS4 secret world ---------------- */
  ks4: {
    title: "KS4 Taster",
    intro: "This is what ICT could look like in Years 11 and 12. Try all 4 tasters to get your KS4 Ready certificate.",
    unitsIntro: "These are real units of the OCN NI Level 1 Award in Information Technology Applications. The ones you've tried in Level Up have a tick.",
    learnt: [
      { m: "k1", t: "I know what ICT courses I could take at KS4." },
      { m: "k2", t: "I've picked the units I'd most like to study." },
      { m: "k3", t: "I can match ICT jobs to what they do." },
      { m: "k4", t: "I've tried questions from real KS4 units." }
    ],
    missions: [
      {
        id: "k1", icon: "🎓", type: "watch", title: "What's next at KS4?", e: ["Explore"],
        video: "clips/ks4-k1.mp4", poster: "clips/ks4-k1.jpg",
        cards: [
          { pic: "🎓", text: "In Years 11 and 12, called KS4, you can study ICT for a real qualification." },
          { pic: "🏅", text: "Lots of schools offer an OCN NI award in IT. It's built from units, just like the badges you've earned in Level Up." },
          { pic: "📁", text: "OCN units don't have a big exam. You show what you can do with a portfolio of evidence: files you've made, screenshots and notes." },
          { pic: "➕", text: "Every unit you pass earns credits. Collect enough credits and you get the award." },
          { pic: "💻", text: "Some schools offer GCSE Digital Technology. You pick a route: Multimedia or Programming." },
          { pic: "🚀", text: "Whichever you pick, the skills you've practised in Level Up give you a head start." }
        ],
        questions: [
          { q: "In Northern Ireland, KS4 is...", a: "Years 11 and 12", w: ["Years 8, 9 and 10", "Primary school", "University"], hint: "It comes after KS3." },
          { q: "Most OCN units are checked by...", a: "A portfolio of your work", w: ["One big exam at the end", "A fitness test", "Nothing at all"], hint: "It's a collection of your evidence." },
          { q: "GCSE Digital Technology has a Multimedia route and a...", a: "Programming route", w: ["Cooking route", "Drama route", "Woodwork route"], hint: "Think about World 5." }
        ]
      },
      {
        id: "k2", icon: "📋", type: "plan", title: "Pick your units", e: ["Evaluate"], pick: 3,
        prompt: "Which 3 units would you most like to study at KS4?",
        tip: "There's no wrong answer. Pick what you enjoyed, or what sounds useful for a job."
      },
      {
        id: "k3", icon: "💼", type: "match", title: "ICT jobs", e: ["Explore"],
        prompt: "Match each job to what it does.",
        hint: "Think about the Career Mode jobs you've tried.",
        pairs: [
          { a: "IT Technician", b: "🛠️ Fixes computers and networks" },
          { a: "Games Designer", b: "🎮 Plans and builds video games" },
          { a: "Cyber Security Analyst", b: "🔐 Protects systems from hackers" },
          { a: "Social Media Manager", b: "💬 Runs a company's online accounts" },
          { a: "Data Analyst", b: "📊 Finds patterns in numbers" },
          { a: "Web Designer", b: "🌐 Makes websites look good and work well" },
          { a: "Graphic Designer", b: "🎨 Designs posters, logos and adverts" },
          { a: "AI Engineer", b: "🤖 Builds and trains AI systems" }
        ],
        counts: { chilled: 4, normal: 6, spicy: 8 }
      },
      {
        id: "k4", icon: "🧪", type: "quiz", title: "Unit taster quiz", e: ["Explore", "Exchange"],
        questions: [
          { q: "Your phone battery runs down fast. What helps?", a: "Turn the screen brightness down", w: ["Download more games", "Leave every app open", "Turn the volume up"], hint: "The screen uses lots of power." },
          { q: "What does a software update usually do?", a: "Fixes bugs and security holes", w: ["Deletes your photos", "Changes your password", "Makes the screen bigger"], hint: "Updates make your device safer." },
          { q: "Your digital footprint is...", a: "Everything about you that's online", w: ["Your shoe size", "A type of virus", "Your Wi-Fi password"], hint: "Every post leaves a mark." },
          { q: "Before you post something, ask yourself...", a: "Would I be happy for anyone to see this, forever?", w: ["Will it get loads of likes?", "Is it late at night?", "Is my battery full?"], hint: "Posts can last forever." },
          { q: "Two-factor authentication means...", a: "A second check, like a code sent to your phone", w: ["Two passwords that are the same", "Two people sharing one account", "Logging in twice by mistake"], hint: "Two steps to get in." },
          { q: "A fake website that tricks you into typing your password is called...", a: "Phishing", w: ["Fishing", "Gaming", "Streaming"], hint: "It's spelt with ph." },
          { q: "A good slide has...", a: "A few key words and a picture", w: ["As many words as will fit", "Really tiny writing", "No title at all"], hint: "Less is more." },
          { q: "Speaker notes in a presentation are...", a: "Notes only the presenter can see", w: ["Notes printed on every slide", "The slide titles", "Comments from the audience"], hint: "They help the person presenting.", spicy: true },
          { q: "Why should every account have a different password?", a: "So one leak doesn't unlock everything", w: ["So you can forget them all", "It makes the internet faster", "It doesn't really matter"], hint: "Think about what a hacker would try next.", spicy: true }
        ]
      }
    ],
    units: [
      { name: "IT User Fundamentals", pic: "💻", world: "w1" },
      { name: "Being Safe and Responsible Online", pic: "🛡️", world: "w2" },
      { name: "Imaging Software Tools", pic: "🎨", world: "w3" },
      { name: "Spreadsheet Software", pic: "📊", world: "w4" },
      { name: "Presentation Software", pic: "📽️", world: null },
      { name: "Capture, Edit and Present Video Sequences", pic: "🎬", world: "w3" },
      { name: "Social Media", pic: "💬", world: null },
      { name: "Using Mobile IT Devices", pic: "📱", world: null },
      { name: "Introduction to Cyber Security", pic: "🔐", world: null }
    ]
  }
};

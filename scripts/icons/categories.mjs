// Hand-made decisions for the animated icon index. sort.mjs reads the vault
// notes and applies these; nothing in here is generated.

const words = (s) => s.trim().split(/\s+/);

/** The scheme, in display order. The text says what a category holds. */
export const CATEGORIES = {
  "Files & Documents": "Files, folders, clipboards, notes, attachments, saving and cloud storage",
  "Text & Editing": "Text formatting, alignment, lists, pens, copy and paste",
  "Interface": "Controls and states: search, filter, sort, settings, plus, minus, check, close, info, alerts, pointers",
  "Layout": "Panels, grids, columns, windows, layers, arranging and aligning objects",
  "Arrows": "Directions, chevrons, refresh, undo, expand, download, log in and out",
  "Communication": "Mail, chat, calls, notifications, sharing, broadcasting",
  "People": "Users, accounts, ID cards, body parts, hand gestures",
  "Faces & Reactions": "Smileys, hearts, stars, thumbs, celebration",
  "Security": "Locks, keys, shields, passwords, fingerprints, surveillance",
  "Devices": "Computers, phones, printers, hardware, power, Wi-Fi, scanning",
  "Media": "Playback, music, instruments, photo and video",
  "Charts": "Charts, trends, gauges, diagrams, presentations",
  "Commerce & Finance": "Shops, carts, parcels, payment, currencies, discounts, business and law",
  "Clothing & Beauty": "Clothes, shoes, jewellery, make-up, hair care",
  "Time & Calendar": "Clocks, timers, alarms, calendars, history",
  "Weather": "Sun, moon, cloud, rain, temperature, lightning",
  "Animals & Nature": "Animals, plants, landscape, water, fire, green energy",
  "Home & Buildings": "Houses, public buildings, furniture, kitchen equipment, bathroom, cleaning, pet supplies",
  "Food & Drink": "Food, drinks, cutlery",
  "Travel & Maps": "Maps, pins, routes, landmarks, luggage, camping, tickets",
  "Transport": "Cars, trains, ships, aircraft, fuel, roadworks",
  "Tools": "Hand tools, building work, craft, drawing and design tools",
  "Development": "Code, Git, databases, terminals, components, workflows",
  "Science & Math": "Laboratory, space, physics, mathematical signs",
  "Education": "School, books, learning",
  "Health": "Medicine, hospital care, body health",
  "Sports & Games": "Sports, fitness, board games, video games, toys, prizes",
  "Shapes": "Plain geometric shapes",
  "Brands": "Trademark logos only",
};

/** Kubai headings that carry a different name in the scheme. */
export const RENAMED = {
  "Time": "Time & Calendar",
  "Nature": "Animals & Nature",
  "Home & Life": "Home & Buildings",
  "Science": "Science & Math",
};

/** Licence per library, or per library/style where families differ. From docs/icons/licences.md. */
export const LICENCES = {
  "lucide-animated": "MIT, ISC",
  "animateicons/lucide-line": "MIT, ISC",
  "animateicons/hugeicons-line": "MIT",
  "titanic": "Unclear",
  "kubai": "MIT",
};

/** Kubai's own heading is overruled for these base icons: [category, reason, icons]. */
export const OVERRULED = [
  ["Files & Documents", "a floppy disk means save", words("save")],
  ["Files & Documents", "a paperclip means attachment", words("paperclip")],
  ["Education", "a shelf of books, kept with the other books", words("library")],
  ["Communication", "inbox is mail, and Kubai files inbox-arrow-down there", words("inbox")],
  ["Time & Calendar", "a calendar", words("calendar-fold")],
  ["Interface", "sorting controls stay together", words("arrow-down-a-z arrow-down-z-a")],
  ["Interface", "window size, kept with maximize and minimize", words("fullscreen")],
  ["Interface", "same flag as Kubai's flag-triangle", words("flag-triangle-right")],
  ["Interface", "same seal as Kubai's badge", words("badge-alert badge-x")],
  ["Layout", "stacking order, with bring-to-front and send-to-back", words("layers")],
  ["Science & Math", "mathematical signs stay together", words("divide equal equal-not infinity")],
  ["Science & Math", "a planet is space, with orbit and satellite", words("planet")],
  ["Faces & Reactions", "new category", words("angry annoyed frown laugh meh smile wink heart heart-circle thumbs-up thumbs-down party-popper balloon star star-half star-circle star-square")],
  ["Clothing & Beauty", "new category", words("baseball-cap barber-pole cream-jar dress handbag high-heel lipstick makeup-brush mitten nail-polish necklace necktie pants perfume scarf sock sunglasses shirt glasses ring comb hair-clipper hair-dryer hanger razor")],
  ["Sports & Games", "a game character", words("ghost")],
  ["Sports & Games", "made for playing games", words("arcade-machine game-cartridge game-console gamepad gamepad-directional handheld-console joystick")],
  ["Sports & Games", "playing card suits", words("club spade")],
  ["Sports & Games", "same bullseye as target", words("target-arrow")],
  ["Security", "incognito, same meaning as detective", words("hat-glasses")],
  ["Devices", "scanning, kept with scan and scan-text", words("scan-line scan-search")],
  ["Devices", "same robot as bot", words("bot-off")],
  ["People", "same card as contact", words("contact-round")],
  ["People", "same ear as ear", words("ear-off")],
  ["Commerce & Finance", "takes payment or gives cash", words("atm pos-terminal")],
  ["Media", "a musician's tempo tool", words("metronome")],
  ["Media", "music and cameras, kept with headphones, turntable and camera", words("disc cd-player music-player earbuds action-camera")],
  ["Security", "same strongbox as vault", words("safe")],
  ["Transport", "a bus", words("school-bus")],
  ["Home & Buildings", "a household item, like candle and lightbulb", words("matchbox")],
  ["Sports & Games", "toys and play, with yo-yo and toy-robot", words("seesaw alphabet-blocks stacking-rings")],
  ["Sports & Games", "a prize, with medal and trophy", words("award")],
  ["Clothing & Beauty", "a shoe", words("hiking-boot")],
  ["Media", "a pause sign, with circle-pause and square-pause", words("octagon-pause")],
  ["Text & Editing", "typed characters", words("ampersand asterisk")],
  ["Travel & Maps", "a map pin", words("map-pin-house")],
  ["Files & Documents", "a cloud with a badge means cloud storage", words("cloud-alert cloud-backup cloud-check cloud-cog cloud-down cloud-lock cloud-minus cloud-off cloud-plus cloud-search cloud-sync cloud-up cloud-x")],
];

/** Icons Kubai does not have, placed by hand. */
export const PLACED = {
  "Files & Documents": words("task folder-tree folder-closed folder-dot folder-root folder-key file-key file-chart-line file-pen-line scroll-text"),
  "Text & Editing": words("square-stack font list-collapse list-chevrons-up-down list-chevrons-down-up list-start list-end text"),
  "Interface": words("sort-up sort-down arrow-down-0-1 arrow-down-1-0 arrow-up-0-1 arrow-up-1-0 arrow-up-a-z arrow-up-z-a arrow-down-narrow-wide arrow-down-wide-narrow arrow-up-narrow-wide arrow-up-wide-narrow list-filter caps-lock square-check square-help square-alert square-info diamond-info toggle-right"),
  "Layout": words("columns-3 columns-4 rows-2 rows-3 rows-4 grid-2x2 grid-3x2 layout panel-left panel-top panel-bottom-dashed panel-left-dashed panel-left-right-dashed panel-right-dashed panel-top-bottom-dashed panel-top-dashed layout-align-bottom layout-align-left layout-align-right layout-align-top layout-three-column layout-three-row layout-two-column layout-two-row align-horizontal align-vertical"),
  "Arrows": words(`refresh refresh-dot collapse redo-dot undo-dot arrow-big-left-dash arrow-big-right-dash
    arrow-all-direction arrow-down-double arrow-left-double arrow-right-double arrow-up-double
    circle-arrow-out-down-left circle-arrow-out-down-right circle-arrow-out-up-left circle-arrow-out-up-right
    move-down move-down-left move-down-right move-left move-right move-up move-up-left move-up-right
    square-arrow-down-left square-arrow-down-right square-arrow-up-left square-arrow-out-down-left
    square-arrow-out-down-right square-arrow-out-up-left square-arrow-right-enter square-arrow-right-exit`),
  "Communication": words("bell-electric message-circle-dashed message-circle-more message-square-dashed message-square-more message-circle-code"),
  "People": words("handshake heart-handshake hand-metal hand-fist hand-helping user-key user-round-key user-round-arrow-left user-ban circle-user circle-user-round square-user square-user-round"),
  "Faces & Reactions": words("confused heart-crack circle-star"),
  "Security": words("shield-ellipsis key-circle"),
  "Devices": words("rotate-phone monitor-speaker monitor-pc chevrons-left-right-ellipsis wifi-zero"),
  "Media": words("play-off captions disc-album mic-audio-lines mic-signal square-stop"),
  "Charts": words("analytics analytics-up analytics-down chart-column chart-no-axes-column chart-no-axes-combined chart-no-axes-column-decreasing chart-no-axes-column-increasing"),
  "Commerce & Finance": words("boxes package-open package-delivered delivery-tracking return-request coupon ticket-percent badge-cent badge-dollar-sign circle-percent diamond-percent circle-dollar-sign circle-euro circle-pound-sterling banknote-arrow-down banknote-arrow-up payment-success money-bag currency-yen currency-peso currency-riyal currency-lari receipt-text receipt-cent receipt-euro receipt-indian-rupee receipt-japanese-yen receipt-pound-sterling receipt-russian-ruble receipt-swiss-franc receipt-turkish-lira gavel open-closed price-low price-high deposit-withdrawal tag-percent"),
  "Time & Calendar": words("calendar-chevrons-right calendar-arrow-down calendar-arrow-up clock-arrow-left clock-arrow-right"),
  "Weather": words("sun-snow wind-arrow-down"),
  "Animals & Nature": words("paw-print recycle waves-arrow-down waves-arrow-up"),
  "Home & Buildings": words("building-complex home-plug home-wifi air-vent university"),
  "Food & Drink": words("coffee-beans leafy-green"),
  "Travel & Maps": words("route-off roller-coaster"),
  "Development": words("api repository database-arrow-down database-arrow-up git-pull-request-arrow git-pull-request-create-arrow"),
  "Health": words("cigarette"),
  "Sports & Games": words("swords biceps-flexed chess-knight chess-bishop waves-ladder"),
  "Shapes": words("triangle-dashed"),
};

/** Trademark logos. Checked before anything else, so no other rule can add to Brands. */
export const BRANDS = new Set(words(`
  apple-logo apple-finder apple-intelligence apple-music apple-news apple-reminder apple-stocks
  apple-vision-pro behance blogger bluesky chat-gpt chrome claude copilot deepseek discord dribbble
  facebook figma framer github gitlab google google-doc google-drive google-gemini google-home
  google-lens google-maps google-photos google-sheet grok instagram kimi-ai linkedin mastodon medium
  microsoft microsoft-admin mistral x-twitter office-365 perplexity-ai pinterest qwen reddit siri skype
  slack snapchat spotify telegram threads tiktok twitch twitter vk waze whatsapp windows wps-office youtube`));

/** Same idea, different spelling. Applies to a whole slug or to the base of a badge version. */
export const ALIASES = Object.fromEntries(`
  login:log-in logout:log-out id:id-card house:home house-plug:home-plug house-wifi:home-wifi
  flask-conical:flask fingerprint-pattern:fingerprint finger-print:fingerprint finger-print-scan:scan-fingerprint
  life-buoy:lifebuoy bolt:nut-bolt flash:zap fire:flame sad:frown neutral:meh location:map-pin notification:bell
  ellipsis:more-horizontal ellipsis-vertical:more-vertical help-circle:circle-help circle-question-mark:circle-help
  help-square:square-help alert:triangle-alert alert-circle:circle-alert alert-diamond:diamond-alert
  alert-square:square-alert information-circle:info information-diamond:diamond-info information-square:square-info
  add:plus add-circle:circle-plus add-square:square-plus plus-square:square-plus cancel:x cancel-circle:circle-x
  cancel-square:square-x checkmark-circle:circle-check circle-check-big:circle-check checkmark-square:square-check
  square-check-big:square-check minus-sign:minus minus-sign-circle:circle-minus minus-sign-square:square-minus
  circle-slash-2:circle-slash edit:square-pen delete:backspace attachment:paperclip attach-file:paperclip
  check-list:list-checks text-bold:bold text-italic:italic text-underline:underline
  text-strikethrough:strikethrough text-align-left:align-left text-align-right:align-right
  text-align-center:align-center text-align-justify:align-justify text-font:font text-indent-less:outdent
  text-indent-more:indent indent-decrease:outdent indent-increase:indent left-to-right-list-bullet:list
  left-to-right-list-number:list-ordered scissor:scissors cursor-pointer:pointer mouse-pointer:cursor
  cursor-click:mouse-pointer-click message:message-square chat:message-square messages-circle:messages
  message-circle-question-mark:message-circle-question delivery-box:package box:package delivery-truck:truck
  discount-tag:tag-percent shopping-basket:basket cart:shopping-cart wallet-minimal:wallet
  credit-card-reader:pos-terminal dollar-sign:currency-dollar euro:currency-euro indian-rupee:currency-rupee
  japanese-yen:currency-yen pound-sterling:currency-pound russian-ruble:currency-ruble swiss-franc:currency-franc
  turkish-lira:currency-lira philippine-peso:currency-peso saudi-riyal:currency-riyal georgian-lari:currency-lari
  bitcoin:currency-bitcoin volume-high:volume-2 volume-up:volume-plus volume-mute:volume-x headphone:headphones
  music-note:music music-2:music music-3:music music-4:music backward:rewind repeat-2:repeat repeat-one:repeat-1
  play-circle:circle-play full-screen:fullscreen maximize-screen:maximize minimize-screen:minimize
  maximize-2:maximize minimize-2:minimize grid-view:grid loading:loader dashboard:layout-dashboard
  sidebar-left:panel-left sidebar-right:panel-right sidebar-top:panel-top sidebar-bottom:panel-bottom
  browser:app-window command-line:terminal code-xml:code earth:globe user-circle:circle-user
  user-settings:user-cog user-block:user-ban user-round-group:users-round security:shield security-block:shield-ban
  lock-password:password password-validation:password-check bike:bicycle baggage-claim:luggage milestone:signpost
  sliders-horizontal:sliders bank:landmark arrow-right-left:arrow-left-right arrow-down-up:arrow-up-down square-arrow-out-up-right:external-link
  sorting:sort sorting-up:sort-up sorting-down:sort-down idea:lightbulb qr-code-scan:scan-qr scan-qr-code:scan-qr
  microchip:cpu radio-receiver:radio dice-5:dice funnel:filter funnel-x:filter-x clear-filters:filter-x
  disc-2:disc disc-3:disc shredder:paper-shredder downvote:thumbs-down upvote:thumbs-up thumb:thumbs-up
  facebook-like:thumbs-up tree-deciduous:tree cog:settings alarm-smoke:smoke-detector shower-head:shower
  fish-symbol:fish airplane:plane connect:plug plug-2:plug vibrate:phone-vibrate circle-power:power
  trash-2:trash building-2:building navigation-2:navigation link-2:link share-2:share undo-2:undo redo-2:redo
  compass-3:compass file-check-2:file-check calendar-check-2:calendar-check folder-git-2:folder-git
  laptop-minimal:laptop tv-minimal:tv map-pin-check-inside:map-pin-check map-pin-minus-inside:map-pin-minus
  map-pin-plus-inside:map-pin-plus map-pin-x-inside:map-pin-x refresh-cw:refresh refresh-ccw:refresh
  refresh-cw-off:refresh-off refresh-ccw-dot:refresh-dot cloudy:clouds paint-brush:paintbrush
  shield-cog-corner:shield-cog toggle-off:toggle-left toggle-on:toggle-right chart-bar-big:chart-bar
  chart-column-big:chart-column git-commit-horizontal:git-commit git-commit-vertical:git-commit
  toggle-switch:toggle table-cells:table card:id-card
  new-twitter:x-twitter new-twitter-rectangle:x-twitter twitter-square:twitter threads-rectangle:threads
  wps-office-rectangle:wps-office vk-square:vk medium-square:medium siri-new:siri office-3-6-5:office-365
  windows-new:windows windows-old:windows
`.trim().split(/\s+/).map((p) => p.split(":")));

/** One slug in one library that means something else there. Key: library/slug. */
export const SLUG_CONCEPTS = {
  "animateicons/hu-apple": "apple-logo",
  "animateicons/hu-apple-0-1": "apple-logo",
  "animateicons/hu-award-0-1": "trophy",
  "animateicons/hu-delete-0-2": "trash",
  "animateicons/hu-forward-0-1": "fast-forward",
  "animateicons/hu-office-3-6-5": "office-365",
  "animateicons/lu-watch": "wristwatch",
  "lucide-animated/delete": "trash",
  "lucide-animated/clap": "clapperboard",
  "titanic/broken-link": "unlink",
  "titanic/buy": "shopping-cart",
  "titanic/caps": "caps-lock",
  "titanic/cheap": "price-low",
  "titanic/cloud": "cloud-sync",
  "titanic/delete": "x",
  "titanic/expand": "fullscreen",
  "titanic/expand-arrow": "chevron-down",
  "titanic/expensive": "price-high",
  "titanic/forward-arrow": "chevron-right",
  "titanic/install": "download",
  "titanic/menu-arrow": "menu",
  "titanic/menu-close": "menu",
  "titanic/menu-close2": "menu",
  "titanic/menu-minus": "menu",
  "titanic/mute": "volume-x",
  "titanic/no-mic": "mic-off",
  "titanic/online": "wifi",
  "titanic/open-message": "mail-open",
  "titanic/refresh-wait": "refresh",
  "titanic/restart": "rotate-cw",
  "titanic/right-left": "arrow-left-right",
  "titanic/search-close": "search-x",
  "titanic/shipped": "truck",
  "titanic/shopping": "shopping-cart",
  "titanic/sorting-alphabet": "arrow-down-a-z",
  "titanic/sorting-numerical": "arrow-down-0-1",
  "titanic/speech": "message-circle-more",
  "titanic/switch": "toggle",
  "titanic/unlock": "lock-open",
  "titanic/up-down": "arrow-up-down",
  "titanic/zoom": "zoom-in",
};

/** Endings that mark a badge or off version, with the spelling used in the index. */
export const VARIANTS = Object.fromEntries(words(`off plus minus x check alert info lock search heart star
  clock cog up down right sync sparkle bolt dot pen shield share play pause stop unread
  add:plus remove:x block:ban ban warning:alert valid:check verified:check expired:x
  sparkles:sparkle question-mark question:question-mark slash quote reply`).map((v) => { const [a, b] = v.split(":"); return [a, b ?? a]; }));

/** An ending on these is part of the icon itself (arrow-down-right, hand-heart), not a badge on it. */
export const NOT_A_BASE = new RegExp(`^(${words(`circle square diamond octagon triangle hexagon rectangle-horizontal
  flag-triangle hand moon scan step play x check redo undo toggle pilcrow
  (arrow|chevron|chevrons|corner|move|square-arrow|circle-arrow|trending|chart|analytics|sort|thumbs)(-.*)?`).join("|")})$`);

/** Badge versions that leave their base icon's category, with the reason. */
export const EXCEPTIONS = {
  "badge-percent": ["Commerce & Finance", "a discount seal, not a status badge"],
  "ticket-percent": ["Commerce & Finance", "a discount coupon, not an entry ticket"],
  ...Object.fromEntries(words("alert backup check cog down lock minus off plus search sync up x").map((v) => [`cloud-${v}`, ["Files & Documents", "a cloud with a badge means cloud storage; the plain cloud is weather"]])),
};

/** Words kept in capitals or brand spelling in readable names. */
export const NAME_WORDS = {
  ai: "AI", api: "API", atm: "ATM", cctv: "CCTV", cd: "CD", cpu: "CPU", crt: "CRT", dna: "DNA", ev: "EV", hd: "HD",
  hdmi: "HDMI", id: "ID", nas: "NAS", nfc: "NFC", pc: "PC", pda: "PDA", pdf: "PDF", pos: "POS", qr: "QR", rss: "RSS",
  sd: "SD", sim: "SIM", tv: "TV", ufo: "UFO", usb: "USB", vhs: "VHS", vr: "VR", xml: "XML", vk: "VK", wps: "WPS",
  gpt: "GPT", github: "GitHub", gitlab: "GitLab", linkedin: "LinkedIn", youtube: "YouTube", tiktok: "TikTok",
  whatsapp: "WhatsApp", deepseek: "DeepSeek", wifi: "Wi-Fi",
};

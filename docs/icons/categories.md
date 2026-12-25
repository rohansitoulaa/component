# Animated icon categories

7,483 animated icons from four libraries, sorted into 29 categories by what the icon is for. The full list is [index.json](index.json), one icon per line. The rules live in [categories.mjs](../../scripts/icons/categories.mjs) and the script that applies them is [sort.mjs](../../scripts/icons/sort.mjs). The source is the set of animated icon notes in the Obsidian vault, starting at `Animation Components/Animated Icons.md`.

## What each category holds

| Category | Holds |
| --- | --- |
| Files & Documents | Files, folders, clipboards, notes, attachments, saving and cloud storage |
| Text & Editing | Text formatting, alignment, lists, pens, copy and paste |
| Interface | Controls and states: search, filter, sort, settings, plus, minus, check, close, info, alerts, pointers |
| Layout | Panels, grids, columns, windows, layers, arranging and aligning objects |
| Arrows | Directions, chevrons, refresh, undo, expand, download, log in and out |
| Communication | Mail, chat, calls, notifications, sharing, broadcasting |
| People | Users, accounts, ID cards, body parts, hand gestures |
| Faces & Reactions | Smileys, hearts, stars, thumbs, celebration |
| Security | Locks, keys, shields, passwords, fingerprints, surveillance |
| Devices | Computers, phones, printers, hardware, power, Wi-Fi, scanning |
| Media | Playback, music, instruments, photo and video |
| Charts | Charts, trends, gauges, diagrams, presentations |
| Commerce & Finance | Shops, carts, parcels, payment, currencies, discounts, business and law |
| Clothing & Beauty | Clothes, shoes, jewellery, make-up, hair care |
| Time & Calendar | Clocks, timers, alarms, calendars, history |
| Weather | Sun, moon, cloud, rain, temperature, lightning |
| Animals & Nature | Animals, plants, landscape, water, fire, green energy |
| Home & Buildings | Houses, public buildings, furniture, kitchen equipment, bathroom, cleaning, pet supplies |
| Food & Drink | Food, drinks, cutlery |
| Travel & Maps | Maps, pins, routes, landmarks, luggage, camping, tickets |
| Transport | Cars, trains, ships, aircraft, fuel, roadworks |
| Tools | Hand tools, building work, craft, drawing and design tools |
| Development | Code, Git, databases, terminals, components, workflows |
| Science & Math | Laboratory, space, physics, mathematical signs |
| Education | School, books, learning |
| Health | Medicine, hospital care, body health |
| Sports & Games | Sports, fitness, board games, video games, toys, prizes |
| Shapes | Plain geometric shapes |
| Brands | Trademark logos only |

The scheme starts from Kubai's 26 headings. Added: Brands, Faces & Reactions, Clothing & Beauty. Renamed: Time to Time & Calendar, Nature to Animals & Nature, Home & Life to Home & Buildings, Science to Science & Math.

## Counts

| Category | lucide-animated | animateicons | titanic | kubai | Total |
| --- | ---: | ---: | ---: | ---: | ---: |
| Files & Documents | 40 | 74 | 2 | 552 | 668 |
| Text & Editing | 12 | 84 | 0 | 166 | 262 |
| Interface | 37 | 162 | 19 | 254 | 472 |
| Layout | 15 | 87 | 0 | 123 | 225 |
| Arrows | 62 | 151 | 7 | 170 | 390 |
| Communication | 27 | 94 | 4 | 309 | 434 |
| People | 16 | 53 | 0 | 145 | 214 |
| Faces & Reactions | 11 | 35 | 5 | 47 | 98 |
| Security | 12 | 53 | 2 | 141 | 208 |
| Devices | 38 | 89 | 3 | 607 | 737 |
| Media | 12 | 97 | 7 | 358 | 474 |
| Charts | 17 | 29 | 0 | 164 | 210 |
| Commerce & Finance | 31 | 102 | 6 | 316 | 455 |
| Clothing & Beauty | 0 | 0 | 0 | 107 | 107 |
| Time & Calendar | 12 | 50 | 1 | 104 | 167 |
| Weather | 19 | 37 | 0 | 107 | 163 |
| Animals & Nature | 10 | 12 | 0 | 104 | 126 |
| Home & Buildings | 8 | 23 | 1 | 354 | 386 |
| Food & Drink | 5 | 8 | 0 | 203 | 216 |
| Travel & Maps | 18 | 52 | 0 | 201 | 271 |
| Transport | 11 | 8 | 1 | 207 | 227 |
| Tools | 7 | 17 | 0 | 121 | 145 |
| Development | 17 | 64 | 0 | 173 | 254 |
| Science & Math | 3 | 6 | 0 | 67 | 76 |
| Education | 2 | 6 | 0 | 83 | 91 |
| Health | 8 | 4 | 0 | 94 | 106 |
| Sports & Games | 6 | 12 | 0 | 143 | 161 |
| Shapes | 1 | 13 | 0 | 33 | 47 |
| Brands | 12 | 78 | 3 | 0 | 93 |
| **Total** | 469 | 1500 | 61 | 5453 | 7483 |

There are 4,033 different ideas (`concept`). 965 of them appear in more than one library: 627 in two, 315 in three and 23 in all four.

## How borderline cases are decided

- The same idea gets the same category in every library and style. AnimateIcons' own category is ignored.
- A badge or off version follows its base icon. `archive-lock` is Files & Documents, not Security.
- Brands holds trademark logos only. The Apple logo is `apple-logo`, the fruit is `apple` in Food & Drink. Bitcoin is a currency. Bluetooth, USB and NFC are device functions. Titanic's `facebook-like` is a thumb, so it sits in Faces & Reactions.
- Upload, download, log in and log out are Arrows, as in Kubai. `cloud-upload` and `cloud-download` are Files & Documents.
- Sorting is Interface, whether by letter, number or size.
- `key` is Security, `keyboard` is Devices, `car-key` is Transport.
- `mouse` is Devices. A pointer on the screen is Interface.
- `bolt` in AnimateIcons is the metal bolt (Tools). The lightning bolt is `zap`.
- `zap` stays in Weather with Kubai's heading, although many people use it for power or speed. Search finds it by those words.
- `bell` is Communication, `school-bell` is Education, `concierge-bell` is Travel & Maps.
- `watch` in Kubai is a smartwatch (Devices). `wristwatch` is Time & Calendar, and so is AnimateIcons' `lu-watch`.
- `ticket` is Travel & Maps. Coupons and `ticket-percent` are Commerce & Finance.
- `clap` in Lucide Animated is a film clapperboard (Media), and its `delete` is a trash can. `delete` elsewhere is the backspace key.

## Exceptions

Badge versions that leave their base icon's category:

- A plain cloud with a badge (alert, backup, check, cog, down, lock, minus, off, plus, search, sync, up, x) is cloud storage, so Files & Documents. The plain cloud and all real weather clouds stay in Weather.
- `badge-percent` and `ticket-percent` are discounts, so Commerce & Finance.

Kubai's own heading is overruled for these icons. Their badge versions move with them.

| Icons | Now in | Why |
| --- | --- | --- |
| save | Files & Documents | a floppy disk means save |
| paperclip | Files & Documents | a paperclip means attachment |
| library | Education | a shelf of books, kept with the other books |
| inbox | Communication | inbox is mail, and Kubai files inbox-arrow-down there |
| calendar-fold | Time & Calendar | a calendar |
| arrow-down-a-z, arrow-down-z-a | Interface | sorting controls stay together |
| fullscreen | Interface | window size, kept with maximize and minimize |
| flag-triangle-right | Interface | same flag as Kubai's flag-triangle |
| badge-alert, badge-x | Interface | same seal as Kubai's badge |
| layers | Layout | stacking order, with bring-to-front and send-to-back |
| divide, equal, equal-not, infinity | Science & Math | mathematical signs stay together |
| planet | Science & Math | a planet is space, with orbit and satellite |
| angry, annoyed, frown, laugh, meh, smile, wink, heart, heart-circle, thumbs-up, thumbs-down, party-popper, balloon, star, star-half, star-circle, star-square | Faces & Reactions | new category |
| baseball-cap, barber-pole, cream-jar, dress, handbag, high-heel, lipstick, makeup-brush, mitten, nail-polish, necklace, necktie, pants, perfume, scarf, sock, sunglasses, shirt, glasses, ring, comb, hair-clipper, hair-dryer, hanger, razor | Clothing & Beauty | new category |
| ghost | Sports & Games | a game character |
| arcade-machine, game-cartridge, game-console, gamepad, gamepad-directional, handheld-console, joystick | Sports & Games | made for playing games |
| club, spade | Sports & Games | playing card suits |
| target-arrow | Sports & Games | same bullseye as target |
| hat-glasses | Security | incognito, same meaning as detective |
| scan-line, scan-search | Devices | scanning, kept with scan and scan-text |
| bot-off | Devices | same robot as bot |
| contact-round | People | same card as contact |
| ear-off | People | same ear as ear |
| atm, pos-terminal | Commerce & Finance | takes payment or gives cash |
| metronome | Media | a musician's tempo tool |
| disc, cd-player, music-player, earbuds, action-camera | Media | music and cameras, kept with headphones, turntable and camera |
| safe | Security | same strongbox as vault |
| school-bus | Transport | a bus |
| matchbox | Home & Buildings | a household item, like candle and lightbulb |
| seesaw, alphabet-blocks, stacking-rings | Sports & Games | toys and play, with yo-yo and toy-robot |
| award | Sports & Games | a prize, with medal and trophy |
| hiking-boot | Clothing & Beauty | a shoe |
| octagon-pause | Media | a pause sign, with circle-pause and square-pause |
| ampersand, asterisk | Text & Editing | typed characters |
| map-pin-house | Travel & Maps | a map pin |
| cloud-alert, cloud-backup, cloud-check, cloud-cog, cloud-down, cloud-lock, cloud-minus, cloud-off, cloud-plus, cloud-search, cloud-sync, cloud-up, cloud-x | Files & Documents | a cloud with a badge means cloud storage |

Three more move because they follow their base: `badge-verified` with `badge`, `pencil-sparkles` with `pencil`, and `message-square-quote` with `message-square`.

## Fields worth knowing

- `style`: `lucide-line`, `hugeicons-line`, `kubai-layered`, `kubai-two-tone`, `kubai-line`, `titanic-line`. `lucide-line` is shared by Lucide Animated and AnimateIcons.
- `keywords` are the note's own search words. 468 Kubai line icons have none in the note, and the 61 Titanic icons have a `purpose` sentence instead. Their list is empty.
- `synonyms` appears only on icons with no keywords. It borrows the words other entries of the same idea have.
- `badgeSource` is the second source file of a Kubai badge or off version.
- `registry` is missing for Kubai and Titanic, because their notes give no such link.
- `licence` comes from [licences.md](licences.md), which also names single icons to leave out. It is set per library in categories.mjs, and per family for AnimateIcons.

## Rebuild

```
node scripts/icons/sort.mjs "<vault>/Animation Components" docs/icons/index.json
```

It prints the count table. It writes nothing and lists the problems if a row can't be read, a total is off, an id repeats, a field is missing, an icon has no category, or an idea lands in two categories. A new icon that no rule covers stops it, so it gets placed by hand in categories.mjs. The counts in this note are copied by hand from that table.

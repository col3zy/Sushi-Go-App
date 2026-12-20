PROJECT: SUSHI GO SCOREKEEPER

Build a complete, polished, mobile-first Progressive Web
App (PWA) called "Sushi Go Scorekeeper".

The application is exclusively for my own personal use
on my iPhone.

It will not be sold, distributed, or published to the
App Store.

The goal is to eliminate manual scoring when playing
the original Sushi Go card game.

Players use physical cards to play the game. At the end
of each round, I use the application to record the cards
collected by each player.

I should be able to score an entire round simply by
tapping pictures of the cards in front of each player.

The application must calculate scores automatically,
including scoring rules that compare players.

Accuracy, speed, and ease of use are the priorities.


==================================================
1. TECHNOLOGY AND ARCHITECTURE
==================================================

Use:

- React
- TypeScript
- Vite
- Progressive Web App architecture
- Local browser storage
- Service worker for offline functionality

Requirements:

- Mobile-first interface optimised for iPhone
- No backend required
- No database server
- No authentication
- No external APIs required during gameplay
- No analytics or tracking
- No advertisements
- No cloud synchronisation
- No public sharing features
- No App Store submission

The application must work entirely offline after
initial installation.

Store all game information locally using IndexedDB
or localStorage.

Automatically save changes immediately.

Closing Safari, restarting the iPhone, or temporarily
losing internet connectivity must not lose game data.

Separate scoring logic from the user interface.

Implement scoring using pure TypeScript functions
with automated unit tests.

Use a clean, maintainable project structure.


==================================================
2. PERSONAL USE AND ARTWORK
==================================================

This application is exclusively for my own private,
non-commercial use.

The agent may search online for official Sushi Go
card artwork.

Prefer authentic artwork from the original Sushi Go
card game wherever licensing permits.

Do not assume private use automatically grants
permission to reproduce copyrighted artwork.

If official artwork cannot be used, create original
illustrations that clearly identify each card type.

Do not use artwork from Sushi Go Party unless it
accurately represents a card in the original game.

Artwork requirements:

- Large, recognisable card images
- Consistent dimensions
- Optimised for touch interaction
- Readable on a small iPhone screen
- Cached locally for offline use
- No network requests needed during gameplay

Keep image assets separate from application logic
so artwork can easily be replaced later.


==================================================
3. GAME SETUP
==================================================

The opening screen should offer:

- New Game
- Resume Game
- Game History

When creating a new game:

1. Select the number of players.
2. Enter player names.
3. Select the planned number of rounds.
4. Start the game.

Support 2–5 players.

Default to 3 rounds.

Allow the planned number of rounds to be changed.

Remember previously entered player names.

Provide sensible default names such as:

Player 1
Player 2
Player 3

Allow players to be renamed before starting.

Once a game starts, retain the selected players
throughout that game.


==================================================
4. ROUND SCORING INTERFACE
==================================================

The main screen should display:

- Current round number
- Planned number of rounds
- Player selection tabs
- Card selection grid
- Recorded cards for the selected player
- Current provisional score
- Cumulative score
- Button to complete the round

Only one player's cards need to be visible at a time.

Switching players should be quick and intuitive.

The application is operated by one person who records
the cards belonging to every player.

CARD ENTRY

Display a large, touch-friendly button for each card.

Tapping a card adds one instance of that card to
the selected player's collection.

Repeated taps add additional copies.

For example:

Tap Sashimi three times to record three Sashimi cards.

Show a quantity badge on each card button.

Display all recorded cards in a separate collection area.

Allow individual cards to be removed.

Provide an Undo button.

Do not require the user to enter scores manually.

Scores must be derived from the recorded cards.

SUPPORTED CARDS

- Tempura
- Sashimi
- Dumpling
- Maki Roll (1 icon)
- Maki Roll (2 icons)
- Maki Roll (3 icons)
- Egg Nigiri
- Salmon Nigiri
- Squid Nigiri
- Wasabi
- Chopsticks
- Pudding

Represent each variation of Maki Roll separately.

Represent each Nigiri type separately.

The interface should remain responsive even when
many cards have been entered.


==================================================
5. WASABI AND NIGIRI ASSOCIATIONS
==================================================

Wasabi and Nigiri associations require special handling.

Each Wasabi card may be associated with:

- Zero Nigiri cards
- One Nigiri card

Each Nigiri card may be associated with:

- Zero Wasabi cards
- One Wasabi card

Associations are optional.

An associated Nigiri scores three times its normal value.

An unassociated Nigiri scores its normal value.

An unassociated Wasabi scores zero points.

The user must be able to:

- Associate a Nigiri with an available Wasabi
- Remove an association
- Change an association
- Leave cards unassociated

Do not automatically associate cards based on the
order in which they were entered.

The application is recording completed collections,
not tracking the chronological order of play.

Prefer a simple interaction such as:

1. Tap a Wasabi card in the recorded collection.
2. Tap the Nigiri card to associate with it.

Alternatively, provide an intuitive pairing interface.

Visually display associated Nigiri on top of Wasabi.

Never allow:

- One Wasabi associated with multiple Nigiri
- One Nigiri associated with multiple Wasabi

Validate associations before completing a round.

Note that the physical game's rules require the next
Nigiri played after an available Wasabi to use it.
Because this app records completed collections rather
than play order, the user is responsible for recording
the correct associations.


==================================================
6. SCORING ENGINE
==================================================

Implement the official scoring rules for the original
Sushi Go game.

Do not implement Sushi Go Party scoring.

Use the official rulebook as the authoritative source.

TEMPURA

Every complete pair scores 5 points.

Examples:

1 Tempura = 0
2 Tempura = 5
3 Tempura = 5
4 Tempura = 10

SASHIMI

Every complete set of three scores 10 points.

Examples:

1 Sashimi = 0
2 Sashimi = 0
3 Sashimi = 10
4 Sashimi = 10
6 Sashimi = 20

DUMPLINGS

1 Dumpling = 1 point
2 Dumplings = 3 points
3 Dumplings = 6 points
4 Dumplings = 10 points
5 or more Dumplings = 15 points

NIGIRI

Egg Nigiri = 1 point
Salmon Nigiri = 2 points
Squid Nigiri = 3 points

WASABI

An associated Nigiri scores triple its normal value.

Egg Nigiri + Wasabi = 3 points
Salmon Nigiri + Wasabi = 6 points
Squid Nigiri + Wasabi = 9 points

Unused Wasabi scores zero.

CHOPSTICKS

Chopsticks score zero points.

MAKI ROLLS

Count the number of maki icons across all Maki cards.

The player with the most maki icons scores 6 points.

The player with the second most scores 3 points.

Implement all official tie rules.

If players tie for first:

- Divide the 6 points equally between them.
- Round down to whole points.
- Do not award second-place points.

If players tie for second:

- Divide the 3 points equally between them.
- Round down to whole points.

Players with zero maki icons cannot score maki points.

Maki scoring must compare all players in the round.

PUDDING

Puddings are retained between rounds.

Pudding cards score no points during individual rounds.

At the end of the game:

- Player(s) with the most puddings receive +6 points.
- Player(s) with the fewest puddings receive -6 points.
- Divide points equally between tied players.
- Ignore fractional points.
- In a two-player game, no pudding penalty applies.

If every player has the same number of puddings,
no pudding points are awarded.

Implement the official rules for all edge cases.

FINAL TIEBREAKER

The player with the highest final score wins.

If players tie on points, the tied player with the
most pudding cards wins.

If tied players also have equal pudding counts,
declare a shared victory.


==================================================
7. ROUND MANAGEMENT
==================================================

A standard game has three rounds.

However, the user must be able to:

- Add additional rounds
- Change the planned round count
- End the game early
- Review completed rounds
- Edit completed rounds

COMPLETING A ROUND

When the user selects Complete Round:

1. Validate recorded cards.
2. Calculate individual card scores.
3. Calculate comparative Maki scores.
4. Display a round summary.
5. Save the completed round.
6. Update cumulative scores.
7. Update pudding totals.
8. Offer to begin the next round.

The round summary should show each player's score
and a breakdown by card category.

EDITING PREVIOUS ROUNDS

Allow the user to return to any completed round.

They should be able to add or remove cards and
modify Wasabi associations.

After editing:

- Recalculate that round.
- Recalculate cumulative scores.
- Recalculate pudding totals.
- Update the scoreboard.
- Update the final result if the game has ended.

Never permanently bake calculated scores into the
game state.

Always derive scores from recorded cards.

ADDITIONAL ROUNDS

Allow the user to extend the game beyond three rounds.

Do not apply pudding scoring until the game ends.

ENDING EARLY

Allow the user to end the game after any completed round.

Ask for confirmation.

Immediately calculate final pudding scoring.

Display the final results.

Allow the game to be reopened and edited afterwards.


==================================================
8. SCOREBOARD
==================================================

Provide a scoreboard accessible at any time.

Display:

- Player names
- Each completed round's score
- Total points before pudding scoring
- Pudding counts
- Current standings

During an unfinished game, clearly distinguish
provisional standings from final results.

At the end of the game display:

- Final round totals
- Pudding bonuses and penalties
- Final scores
- Winner
- Final rankings

Use a clear, attractive scoreboard.

Include a cumulative score chart showing how players'
scores changed after each round.

Show pudding scoring as a separate final step.

Highlight the winning player.

If pudding scoring changes the leader, make this
visually apparent.

Provide a detailed score breakdown when a player
or round is selected.


==================================================
9. USER EXPERIENCE
==================================================

The interface must be optimised for iPhone.

Design principles:

- Mobile-first
- Portrait orientation prioritised
- Large touch targets
- Minimal typing
- Fast player switching
- Clear card illustrations
- Immediate visual feedback
- High-contrast text
- Accessible colours
- Smooth but restrained animations

Use a friendly sushi-themed design.

Avoid clutter.

The most important screen is card entry.

It should be possible to record a completed player's
collection in seconds.

Show card counts clearly.

Show provisional scores updating as cards are entered.

When cards do not yet form a scoring set, explain why.

Examples:

"2 Sashimi: 0 points. Need 1 more for 10 points."

"3 Tempura: 5 points. 1 unpaired."

"4 Dumplings: 10 points."

Display Maki scores as provisional until the other
players' collections have been entered.

Use clear confirmation dialogs for destructive actions.

Include a simple way to undo mistakes.

Do not require navigating through multiple screens
just to record a single card.


==================================================
10. DATA PERSISTENCE
==================================================

All game state must be saved locally.

Automatically save after every meaningful change.

Support:

- Resume unfinished game
- View completed games
- Review previous scores
- Delete saved games
- Start a new game

Retain player names between games.

Store raw card collections and associations.

Calculate scores dynamically.

Use a versioned data format so future application
updates can migrate existing saved games.

Include JSON export and import.

Ensure invalid imported data cannot corrupt the app.

Do not transmit game data to external services.


==================================================
11. OFFLINE FUNCTIONALITY
==================================================

The application must function completely offline
after initial installation.

Cache:

- HTML
- CSS
- JavaScript
- Fonts
- Card artwork
- Icons
- Other required static assets

Do not rely on remote image URLs during gameplay.

Do not require a network connection to:

- Start a game
- Enter cards
- Calculate scores
- Complete rounds
- End games
- View game history

Use a service worker and appropriate PWA configuration.

Ensure the application can be added to the iPhone
Home Screen through Safari.

Provide an app icon and standalone display mode.


==================================================
12. DEPLOYMENT
==================================================

This application is for private personal use.

It does not need:

- App Store approval
- Public App Store distribution
- Public user registration
- Public discoverability
- A commercial hosting service

Prefer the simplest possible deployment method.

The development environment may run in the cloud,
but the finished application should execute locally
on the iPhone.

All scoring and data storage must occur on the device.

If HTTPS hosting is required for initial PWA
installation, explain the simplest practical option.

Do not assume that opening an HTML file directly
from the iPhone Files app provides full PWA support.

Provide clear instructions for:

1. Running the application during development.
2. Building the production version.
3. Making it accessible to Safari.
4. Installing it on the iPhone Home Screen.
5. Confirming that it works offline.

Avoid unnecessary infrastructure.


==================================================
13. TESTING
==================================================

Implement automated unit tests for the scoring engine.

Tests must cover:

- Tempura pairs
- Incomplete Tempura sets
- Sashimi sets
- Incomplete Sashimi sets
- Dumpling scoring
- Dumpling maximum score
- Every Nigiri type
- Nigiri with Wasabi
- Nigiri without Wasabi
- Unused Wasabi
- Multiple Wasabi associations
- Invalid Wasabi associations
- Maki first-place scoring
- Maki second-place scoring
- Maki ties
- Maki zero-icon cases
- Pudding scoring
- Pudding ties
- Two-player pudding rules
- Final score ties
- Final pudding tiebreakers
- Additional rounds
- Early game termination
- Editing completed rounds
- Recalculating cumulative scores
- Data persistence
- Export and import

Test the application with 2, 3, 4 and 5 players.

Verify that all scores match the official rulebook.

Include a test using this example:

Three players: Andy, Sarah and Jessie.

Round 1:
Andy 24
Sarah 19
Jessie 12

Round 2:
Andy 17
Sarah 20
Jessie 11

Round 3:
Andy 14
Sarah 19
Jessie 14

Final pudding adjustments:
Andy 0
Sarah -6
Jessie +6

Expected final totals:
Andy 55
Sarah 52
Jessie 43

Winner: Andy.

This example tests score aggregation and final
pudding adjustments. It does not provide individual
card collections.

Run the automated tests and correct any failures.


==================================================
14. DELIVERABLES
==================================================

Produce a complete, functioning application.

Not a mockup or static prototype.

Deliver:

1. Complete React/TypeScript source code.
2. Functional card-entry interface.
3. Accurate Sushi Go scoring engine.
4. Wasabi/Nigiri association interface.
5. Player and round management.
6. Live scoreboard.
7. Final results screen.
8. Cumulative score chart.
9. Local game persistence.
10. Game history.
11. Offline PWA functionality.
12. App icons and card artwork.
13. Automated unit tests.
14. Local development instructions.
15. iPhone installation instructions.

The application must build successfully.

Run tests and fix failures before declaring completion.

Verify that the layout works on a narrow iPhone screen.

Avoid placeholder buttons or non-functional controls.


==================================================
15. IMPLEMENTATION PRIORITIES
==================================================

Implement in this order:

1. Data model
2. Scoring engine
3. Automated scoring tests
4. Game setup
5. Card-entry interface
6. Wasabi associations
7. Round completion
8. Scoreboard
9. Pudding scoring and game completion
10. Persistence
11. PWA offline support
12. Artwork and visual polish
13. Game history
14. Final testing

Do not sacrifice scoring correctness for appearance.

Do not stop after creating the initial project structure.

Continue until the application can be used to score
a complete game of Sushi Go.

Make reasonable implementation decisions independently.

Only ask questions if a missing decision genuinely
prevents implementation.

FINAL GOAL

I want to open the app on my iPhone, enter the players'
names, play Sushi Go using physical cards, and simply
tap the cards collected by each player after each round.

The application should handle everything else.

It should be fast enough that using the app is easier
than calculating scores manually.

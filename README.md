# KhetDiary

**Your farm. Your records. Your voice.**

KhetDiary is a voice-first farm expense diary in Hindi and English. A farmer speaks an expense, checks what the app understood, saves it, and asks how much was spent on a crop.

- **Live app:** [khetdiary.onrender.com](https://khetdiary.onrender.com) (free hosting: the first open can take about a minute)
- **Theme:** Livelihoods and small business
- **Built by:** Shreya Singh, for the Scaler × Wispr Flow "Build for Bharat" hackathon

## Vision

Every farmer in India should have their own farm diary, filled just by speaking in their own language: money first, and later everything on the farm.

## What works today

- Speak or type an expense in Hindi or English
- Finds the crop, expense type, count, rate, total and advance
- Expense types: Labour, Fertiliser, Seed, Irrigation, Spray, Tractor and Other
- Calculates the balance still to pay, shows it and speaks it
- Asks when it is unclear whether an amount is for each one or the total
- Lets the user correct any value before saving
- Shows recent entries and the total for each crop
- Answers "How much did I spend on wheat?" on screen and aloud

## Run with Docker

You need Docker Desktop running. No API keys and no `.env` file are needed.

```bash
git clone https://github.com/Shreyav23Singh/khetdiary.git
cd khetdiary
docker compose up --build
```

Open **http://localhost:8080**. The first build takes a few minutes.

- Stop the app: press `Ctrl+C`, then run `docker compose down`
- Delete saved data: `docker compose down -v`
- If port 8080 is busy, stop the program using it and run the command again

## Using voice

- Use Google Chrome with an internet connection and allow the microphone
- Choose the language (Hindi or English) before speaking
- Say one expense per sentence
- If the microphone cannot be used, type the sentence instead

## Sentences to try

**Hindi**

- मेरे गोभी के खेत में 125 मजदूर काम कर रहे हैं, हर एक मजदूर का 1,200 रुपये है, मैंने एडवांस 10,000 दिया है, तो मुझे कितना देना पड़ेगा?
- गेहूं के खेत के लिए 18 बोरी डीएपी खाद ली, हर एक बोरी 1,350 रुपये की, 5,000 रुपये एडवांस दिया, बाकी कितना देना है?
- गोभी में कुल कितना खर्चा हुआ?

**English**

- In my cauliflower field 125 labourers are working, 1,200 rupees each, I gave an advance of 10,000, how much do I have to pay?
- I bought 45 kg seed for paddy, 320 rupees per kg, advance 4,000, how much is left?
- How much did I spend on cauliflower?

## Technology

| Part | Technology |
|---|---|
| Web app | React 19, Vite 8, CSS |
| Voice | Browser Web Speech API and speech synthesis |
| Server | Java 21, Spring Boot 4.2, REST API |
| Understanding | Own rule-based parser with Hindi and English word files |
| Database | H2 file database, Spring Data JPA |
| Packaging and hosting | Docker, Docker Compose, Render |

## How it works

Speech → text (browser) → parser (Spring Boot) → confirm screen (React) → database (H2) → totals shown and spoken

| API | Purpose |
|---|---|
| `GET /api/health` | Checks that the server is running |
| `POST /api/parse` | Turns a sentence into expense details |
| `POST /api/expenses` | Saves a confirmed expense |
| `GET /api/expenses` | Lists saved expenses |
| `GET /api/totals` | Gives the total for each crop |

## Folders

```text
backend/
  src/main/java/com/Khetdiary/
    controller/   API endpoints
    service/      sentence parser
    model/        database table
    repository/   database access
    dto/          data sent between app and server
  src/main/resources/languages/   Hindi and English words
frontend/src/
  components/     screen parts
  hooks/          microphone and spoken replies
  services/       calls to the server
Dockerfile
docker-compose.yml
```

## Run for development

You need Java 21 and Node.js.

```bash
# terminal 1 (on Windows use .\mvnw.cmd)
cd backend
./mvnw spring-boot:run

# terminal 2
cd frontend
npm install
npm run dev
```

Open **http://localhost:5173**.

## Coming next

- Several expenses in one sentence
- Two-sided confirmation between farmer and labourer
- Private accounts and permanent storage
- Budget, sales, and profit or loss
- Farm activity diary
- More Indian languages and offline entry

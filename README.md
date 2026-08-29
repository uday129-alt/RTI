# RTI Saathi (Build What Moves India Prototype)

> **Subtitle:** A simpler way to ask for information from public authorities.

**RTI Saathi** is an independent, citizen-first Right to Information assistant built for the **Build What Moves India** hackathon. It replaces vague government portals with a guided journey:

$$\text{Understand the Problem} \longrightarrow \text{Search Public Info First} \longrightarrow \text{Identify Authority} \longrightarrow \text{Format RTI Questions} \longrightarrow \text{Review \& Download PDF}$$

---

## 🚀 Key Features

1. **Search Before Filing RTI (FOIA.gov inspired):**
   - Helps citizens discover if requested information (e.g. road repair work orders, EPF balances, ration quotas) is already published by official government departments.
   - Groq AI maps user query intent to a curated database of official government portals (`morth.nic.in`, `omms.nic.in`, `dfpd.gov.in`, etc.).

2. **Groq AI Wording Improvement:**
   - Converts conversational language (e.g. *"Why hasn't the road near my village been repaired?"*) into legally precise, actionable RTI questions asking for certified work orders, sanctioned amounts, contractor details, and expenditure logs.

3. **Guided RTI Request Builder:**
   - Step-by-step wizard (no daunting multi-page government forms).
   - Smart PIO public authority auto-suggestion.
   - Add, edit, reorder, or delete numbered questions.

4. **Review & PDF Generation:**
   - Interactive pre-submission checklist ensuring clear questions and non-vague requests.
   - Synthetic reference number generator (`RTI-DEMO-2026-XXXXX`).
   - Server-side PDF generation streaming clean, printable RTI applications via `pdf-lib`.

5. **Citizen Dashboard:**
   - Simple view of draft and demo-submitted RTI applications.

---

## 🛠️ Tech Stack

- **Framework:** Next.js 14 (App Router) + React + TypeScript
- **Styling:** Tailwind CSS + Lucide Icons + Framer Motion (glassmorphic dark UI)
- **AI Integration:** Groq API (`llama-3.3-70b-versatile`)
- **Database:** MongoDB Atlas (with graceful in-memory fallback if disconnected)
- **PDF Generation:** `pdf-lib`
- **Hosting:** Ready for Vercel deployment

---

## ⚙️ Environment Variables Setup

Create a `.env` file in the root directory:

```env
# Groq API Key (Server-side only)
GROQ_API_KEY=gsk_your_groq_api_key_here

# MongoDB Connection String (Atlas or local)
MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/rtisaathi?retryWrites=true&w=majority

# Application Metadata
NEXT_PUBLIC_APP_NAME=RTI Saathi
NEXT_PUBLIC_APP_URL=http://localhost:3000

# Auth Secret for Session Handling
AUTH_SECRET=rti_saathi_demo_secret_key_2026_secure_32char

# Pinecone Vector Database Config
PINECONE_API_KEY=pcsk_your_pinecone_api_key_here
PINECONE_INDEX=rti-responses
PINECONE_NAMESPACE=default
```

---

## 🌲 Pinecone Vector Database & Mock CSV Ingestion

The feature **"Check Existing RTI Answers"** uses Pinecone vector search over `data/mock_india_central_rti_responses_100.csv`.

To run the CSV ingestion script:

```bash
# 1. Add your Pinecone API Key in .env:
# PINECONE_API_KEY=pcsk_...

# 2. Run the idempotent ingestion script:
node scripts/ingest-pinecone.mjs
```

> **Note:** If `PINECONE_API_KEY` is omitted, the application automatically operates in local semantic vector search mode so the prototype is 100% functional out of the box.


---

## 💻 How to Run Locally

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Start Development Server:**
   ```bash
   npm run dev
   ```
   Open [http://localhost:3000](http://localhost:3000) in your browser.

3. **Seed Database (Optional):**
   ```bash
   npm run seed
   ```

---

## 🔐 Demo Credentials

- **Email:** `demo@rtisaathi.in`
- **Password:** `demo123`

---

## ⚠️ Hackathon Disclaimer & Mocked Functionality

- **Independent Prototype:** This application is NOT an official Government of India portal and is built exclusively for demonstration in the **Build What Moves India** hackathon.
- **No Government Interoperability:** It does not interact with, scrape, or submit requests to live government RTI portals or restricted APIs.
- **Synthetic Data:** Uses synthetic/mock applicant data. No real Aadhaar, OTPs, or financial transactions are handled.

---

## 🌐 Deploying to Vercel

1. Push code to GitHub.
2. Import project into Vercel.
3. Add environment variables (`GROQ_API_KEY`, `MONGODB_URI`, `AUTH_SECRET`, `NEXT_PUBLIC_APP_URL`).
4. Deploy!

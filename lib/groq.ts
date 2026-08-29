import Groq from 'groq-sdk';

const apiKey = process.env.GROQ_API_KEY || '';
const isKeyValid = apiKey && !apiKey.includes('placeholder') && apiKey.startsWith('gsk_');

const groq = isKeyValid ? new Groq({ apiKey }) : null;

// Available Groq models in fallback order
const GROQ_MODELS = [
  'llama-3.3-70b-versatile',
  'llama-3.1-8b-instant',
  'mixtral-8x7b-32768'
];

export interface ExtractedIntent {
  topic: string;
  department: string;
  informationRequested: string;
  keywords: string[];
}

export interface ImprovedRequest {
  summary: string;
  questions: string[];
  suggestedDepartment: string;
  suggestedAuthority: string;
}

export interface AuthoritySuggestion {
  suggestedAuthority: string;
  authorityType: 'Ministry' | 'Department' | 'Apex Body' | 'Other';
  confidence: 'Strong match' | 'Possible match' | 'Needs confirmation';
  reasoning: string;
  alternativeAuthorities: string[];
  needsUserConfirmation: boolean;
}

export interface JurisdictionResult {
  governmentLevel: 'CENTRAL' | 'STATE' | 'LOCAL' | 'UNCLEAR';
  confidence: 'HIGH' | 'MEDIUM' | 'LOW';
  suggestedCentralAuthority: string | null;
  reason: string;
  needsClarification: boolean;
  clarificationQuestion?: string;
  clarificationOptions?: string[];
}

// Helper to execute Groq chat completion with automatic model fallback
async function createChatCompletion(messages: any[], temperature = 0.2) {
  if (!groq) return null;

  for (const model of GROQ_MODELS) {
    try {
      const response = await groq.chat.completions.create({
        messages,
        model,
        temperature,
        response_format: { type: 'json_object' }
      });
      const content = response.choices[0]?.message?.content;
      if (content) return content;
    } catch (err: any) {
      console.warn(`Groq model ${model} failed:`, err?.message || err);
      // Continue to next model in fallback list
    }
  }
  return null;
}

// Intent extraction helper (Central Government scope)
export async function extractIntent(userQuery: string): Promise<ExtractedIntent> {
  if (groq) {
    const messages = [
      {
        role: 'system',
        content: `You are an expert assistant for Indian Central Government Right to Information (RTI) applications.
Analyze the citizen's query and extract structured information in JSON format ONLY:
{
  "topic": "short topic like national highway repair, income tax refund, EPF claim",
  "department": "likely Central Government ministry or department",
  "informationRequested": "concise statement of what data/records are requested",
  "keywords": ["array", "of", "search", "keywords"]
}`
      },
      {
        role: 'user',
        content: userQuery
      }
    ];

    const content = await createChatCompletion(messages, 0.2);
    if (content) {
      try {
        const parsed = JSON.parse(content);
        return {
          topic: parsed.topic || 'General Information',
          department: parsed.department || 'General Administration',
          informationRequested: parsed.informationRequested || userQuery,
          keywords: Array.isArray(parsed.keywords) ? parsed.keywords : [userQuery]
        };
      } catch {
        // Fallback below
      }
    }
  }

  // Deterministic Fallback Logic
  const lower = userQuery.toLowerCase();
  let topic = 'General Public Services';
  let department = 'General Administration';
  const keywords: string[] = [];

  if (lower.includes('highway') || lower.includes('morth') || lower.includes('nhai') || lower.includes('national highway')) {
    topic = 'National Highway Construction & Maintenance';
    department = 'Ministry of Road Transport & Highways';
    keywords.push('highway', 'morth', 'nhai', 'work order', 'tenders');
  } else if (lower.includes('railway') || lower.includes('train') || lower.includes('station')) {
    topic = 'Railways Infrastructure & Delay Information';
    department = 'Ministry of Railways';
    keywords.push('railway', 'train', 'irctc', 'fares', 'delays');
  } else if (lower.includes('tax') || lower.includes('itr') || lower.includes('refund') || lower.includes('pan')) {
    topic = 'Income Tax & Refund Status';
    department = 'Central Board of Direct Taxes (CBDT)';
    keywords.push('income tax', 'itr', 'refund', 'pan', 'cbdt');
  } else if (lower.includes('pf') || lower.includes('epf') || lower.includes('pension')) {
    topic = 'EPF & Provident Fund';
    department = 'Employees Provident Fund Organisation (EPFO)';
    keywords.push('epf', 'pf', 'pension', 'passbook');
  } else {
    keywords.push(...userQuery.split(' ').filter(w => w.length > 3));
  }

  return {
    topic,
    department,
    informationRequested: userQuery,
    keywords: keywords.length > 0 ? keywords : [userQuery]
  };
}

// Request Improvement helper (Formulates formal RTI questions)
export async function improveRtiRequest(userQuery: string): Promise<ImprovedRequest> {
  if (groq) {
    const messages = [
      {
        role: 'system',
        content: `You are an RTI question formulation assistant for Indian citizens.
Convert the citizen's plain-language information request into 3 to 5 clear, precise, and answerable RTI questions.

Rules:
- Preserve the citizen's original intent.
- Do not change what information the citizen is requesting.
- Do not invent facts.
- Do not provide answers.
- Do not add information that was not requested.
- Make questions specific and fact-based.
- Prefer questions requesting existing records, documents, figures, dates, orders, reports or other information held by the public authority.
- Avoid unnecessary legal terminology.
- Do not mention that you are an AI.
- Return JSON format ONLY:
{
  "summary": "Brief summary of information requirement",
  "questions": [
    "1. First specific RTI question requesting figures, budget or official records",
    "2. Second specific RTI question requesting certified copies, sanction orders or allocations",
    "3. Third specific RTI question requesting breakdown or status report"
  ],
  "suggestedDepartment": "Likely Ministry or Department name",
  "suggestedAuthority": "Public Information Officer"
}`
      },
      {
        role: 'user',
        content: `Citizen Query: "${userQuery}".`
      }
    ];

    const content = await createChatCompletion(messages, 0.3);
    if (content) {
      try {
        const parsed = JSON.parse(content);
        const rawQs = Array.isArray(parsed.questions) ? parsed.questions : [];
        const cleanedQs = rawQs.map((q: string, idx: number) => {
          let trimmed = q.trim();
          if (!/^\d+\./.test(trimmed)) {
            trimmed = `${idx + 1}. ${trimmed}`;
          }
          return trimmed;
        });

        if (cleanedQs.length > 0) {
          return {
            summary: parsed.summary || 'Certified information and records request',
            questions: cleanedQs,
            suggestedDepartment: parsed.suggestedDepartment || 'Ministry of Home Affairs',
            suggestedAuthority: parsed.suggestedAuthority || 'Public Information Officer'
          };
        }
      } catch {
        // Fallback below
      }
    }
  }

  // Deterministic Fallback Logic
  const lower = userQuery.toLowerCase();
  let questions: string[] = [];

  if (lower.includes('railway') || lower.includes('train')) {
    questions = [
      `1. What was the total budget allocation made to Indian Railways for the financial year 2025–26?`,
      `2. Please provide the details of the funds allocated to Indian Railways for the financial year 2025–26 under capital and operational heads.`,
      `3. Please provide certified copies of records showing the category-wise budget allocation and expenditure planned for Indian Railways for 2025–26.`
    ];
  } else if (lower.includes('school') || lower.includes('education') || lower.includes('kv')) {
    questions = [
      `1. What is the total number of government schools / Kendriya Vidyalayas sanctioned and constructed during the financial year 2024–25?`,
      `2. Please provide the district-wise details of funds allocated and utilized for government school infrastructure development.`,
      `3. Please provide certified copies of sanction orders and completion records for newly constructed government schools.`
    ];
  } else {
    questions = [
      `1. What is the total budget sanctioned and funds allocated for the work/scheme regarding: "${userQuery}"?`,
      `2. Please provide certified copies of official records, sanction orders, or guidelines issued for this requirement.`,
      `3. Please provide details of the financial disbursement and target completion timelines recorded for this matter.`
    ];
  }

  return {
    summary: `Information requirement: ${userQuery.slice(0, 80)}`,
    questions,
    suggestedDepartment: 'Ministry of Home Affairs',
    suggestedAuthority: 'Public Information Officer'
  };
}

// AI Authority Suggestion helper (Only from controlled Central list)
export async function suggestAuthority(
  originalRequest: string,
  controlledList: string[]
): Promise<AuthoritySuggestion> {
  if (groq) {
    const listStr = controlledList.map((a, i) => `${i + 1}. ${a}`).join('\n');
    const messages = [
      {
        role: 'system',
        content: `You are an expert on the Indian Right to Information Act 2005 and Central Government Ministries/Departments.
A citizen has submitted an RTI query. Your task is to identify the most appropriate Central Public Authority from the CONTROLLED LIST below.

IMPORTANT RULES:
- You MUST select suggestedAuthority ONLY from the controlled list provided.
- Do NOT invent departments or authorities not in the list.
- Do NOT claim legal certainty. Use hedged language ("appears to", "may relate to").
- alternativeAuthorities must also only come from the controlled list.

CONTROLLED LIST:
${listStr}

Return ONLY valid JSON matching this schema:
{
  "suggestedAuthority": "exact name from controlled list",
  "authorityType": "Ministry" | "Department" | "Apex Body" | "Other",
  "confidence": "Strong match" | "Possible match" | "Needs confirmation",
  "reasoning": "One to two plain-language sentences explaining why this Central authority is likely relevant.",
  "alternativeAuthorities": ["name from controlled list", "name from controlled list"],
  "needsUserConfirmation": true
}`
      },
      {
        role: 'user',
        content: `Citizen RTI query: "${originalRequest}".`
      }
    ];

    const content = await createChatCompletion(messages, 0.2);
    if (content) {
      try {
        const parsed = JSON.parse(content);
        const suggested = controlledList.find(
          a => a.toLowerCase() === (parsed.suggestedAuthority || '').toLowerCase()
        ) || controlledList[0];

        const alternatives = Array.isArray(parsed.alternativeAuthorities)
          ? parsed.alternativeAuthorities
              .map((a: string) => controlledList.find(c => c.toLowerCase() === a.toLowerCase()))
              .filter((a: string | undefined): a is string => !!a && a !== suggested)
              .slice(0, 3)
          : [];

        return {
          suggestedAuthority: suggested,
          authorityType: (['Ministry', 'Department', 'Apex Body', 'Other'].includes(parsed.authorityType)
            ? parsed.authorityType
            : 'Ministry') as AuthoritySuggestion['authorityType'],
          confidence: (['Strong match', 'Possible match', 'Needs confirmation'].includes(parsed.confidence)
            ? parsed.confidence
            : 'Possible match') as AuthoritySuggestion['confidence'],
          reasoning: parsed.reasoning || 'This Central Public Authority may be responsible for the information requested.',
          alternativeAuthorities: alternatives,
          needsUserConfirmation: true
        };
      } catch {
        // Fallback below
      }
    }
  }

  return deterministicAuthorityFallback(originalRequest, controlledList);
}

function deterministicAuthorityFallback(query: string, list: string[]): AuthoritySuggestion {
  const lower = query.toLowerCase();

  const rules: Array<{ keywords: string[]; authority: string; reasoning: string }> = [
    {
      keywords: ['cybercrime', 'crime', 'ncrb', 'home affairs', 'security', 'cbi', 'internal security'],
      authority: 'Ministry of Home Affairs',
      reasoning: 'Your query relates to cybercrime or national security statistics, which are handled by the Ministry of Home Affairs.'
    },
    {
      keywords: ['railway', 'train', 'rail', 'irctc', 'railway station', 'bogie'],
      authority: 'Ministry of Railways',
      reasoning: 'Your query concerns railways and rail infrastructure, which fall under the Ministry of Railways.'
    },
    {
      keywords: ['highway', 'national highway', 'morth', 'nhai', 'toll gate'],
      authority: 'Ministry of Road Transport & Highways',
      reasoning: 'Your query concerns national highways or central transport policies managed by the Ministry of Road Transport & Highways.'
    },
    {
      keywords: ['iit', 'iim', 'central university', 'cbse', 'ugc', 'aicte', 'samagra shiksha'],
      authority: 'Ministry of Education',
      reasoning: 'Your query concerns central educational institutions or national education policies managed by the Ministry of Education.'
    },
    {
      keywords: ['aiims', 'ayushman bharat', 'icmr', 'central health', 'cghs'],
      authority: 'Ministry of Health & Family Welfare',
      reasoning: 'Your query concerns central healthcare schemes or apex medical bodies under the Ministry of Health & Family Welfare.'
    },
    {
      keywords: ['epf', 'pf', 'epfo', 'provident fund', 'pension claim', 'labour law'],
      authority: 'Ministry of Labour & Employment',
      reasoning: 'Your query concerns provident fund or central labour regulations under the Ministry of Labour & Employment.'
    },
    {
      keywords: ['aadhaar', 'uidai', 'meity', 'digital india', 'it act', 'cyber policy'],
      authority: 'Ministry of Electronics & Information Technology',
      reasoning: 'Your query concerns Aadhaar or digital governance handled by the Ministry of Electronics & Information Technology.'
    },
    {
      keywords: ['income tax', 'itr', 'cbdt', 'gst council', 'customs', 'finance policy'],
      authority: 'Ministry of Finance',
      reasoning: 'Your query concerns taxation or central financial policies under the Ministry of Finance.'
    },
    {
      keywords: ['pm-kisan', 'kisan credit', 'central agriculture', 'icar', 'msp'],
      authority: 'Ministry of Agriculture & Farmers Welfare',
      reasoning: 'Your query concerns central agricultural schemes under the Ministry of Agriculture & Farmers Welfare.'
    },
  ];

  for (const rule of rules) {
    if (rule.keywords.some(k => lower.includes(k))) {
      const found = list.find(a => a.toLowerCase().includes(rule.authority.toLowerCase())) || list[0];
      return {
        suggestedAuthority: found,
        authorityType: 'Ministry',
        confidence: 'Possible match',
        reasoning: rule.reasoning,
        alternativeAuthorities: list.slice(0, 3).filter(a => a !== found),
        needsUserConfirmation: true
      };
    }
  }

  return {
    suggestedAuthority: list[0],
    authorityType: 'Ministry',
    confidence: 'Needs confirmation',
    reasoning: 'Please select the Central Ministry or Department that you believe holds this information.',
    alternativeAuthorities: list.slice(1, 4),
    needsUserConfirmation: true
  };
}

// ─── NEW JURISDICTION CLASSIFIER ─────────────────────────────────────────────

export async function classifyJurisdiction(query: string, controlledAuthorities: string[]): Promise<JurisdictionResult> {
  if (groq) {
    const listSnippet = controlledAuthorities.slice(0, 15).join(', ');
    const messages = [
      {
        role: 'system',
        content: `You are an expert on the Indian Right to Information (RTI) Act 2005 and Indian administrative structures.
Your task is to classify whether a citizen's RTI query belongs to the CENTRAL Government, a STATE Government, a LOCAL Government body, or is UNCLEAR.

CONTEXT & RULES:
1. CENTRAL Government queries relate to:
   - National Highways (NHAI, MoRTH), Indian Railways, Income Tax (CBDT), EPF/Provident Fund (EPFO), Aadhaar (UIDAI), Passports/Visas, Central Armed Police Forces/MHA, Cybercrime statistics, PM-KISAN, AIIMS, IITs/IIMs, CBSE, Central Ministries.
2. STATE Government queries relate to:
   - State police recruitment, State road repairs, State PWD, Gram Panchayat, Block Development Office (BDO), Ration Card / FPS allotment, Tehsildar / Land records (Khasra/Khatauni), District Civil Hospital / PHC, State Universities, Primary/High Schools, State Transport (RTC).
3. LOCAL Government queries relate to:
   - Municipal Corporation / Nagar Palika, Municipal property tax, local ward street lights, garbage collection, local drainage, town planning.
4. UNCLEAR queries relate to:
   - Generic one-word or ambiguous queries like "hospitals", "teachers", "police", "roads", "pension", "scholarship" where context doesn't reveal Central vs State.

Available Central Authorities sample: ${listSnippet}...

Return ONLY valid JSON matching this schema:
{
  "governmentLevel": "CENTRAL" | "STATE" | "LOCAL" | "UNCLEAR",
  "confidence": "HIGH" | "MEDIUM" | "LOW",
  "suggestedCentralAuthority": "Exact name from sample list if CENTRAL, else null",
  "reason": "1-2 plain language sentences using hedged terms like 'appears to', 'likely', 'may relate to'. Explain why it belongs to Central vs State/Local.",
  "needsClarification": true | false,
  "clarificationQuestion": "If UNCLEAR, ask a simple question like 'Are you asking about a Central Government hospital or a State/local hospital?' else null",
  "clarificationOptions": ["Option 1 (e.g. Central AIIMS/Military Hospital)", "Option 2 (e.g. State District Hospital/PHC)"]
}`
      },
      {
        role: 'user',
        content: `Citizen RTI Question: "${query}"`
      }
    ];

    const content = await createChatCompletion(messages, 0.2);
    if (content) {
      try {
        const parsed = JSON.parse(content);
        const validLevel = ['CENTRAL', 'STATE', 'LOCAL', 'UNCLEAR'].includes(parsed.governmentLevel)
          ? parsed.governmentLevel
          : 'UNCLEAR';

        let suggestedAuth = null;
        if (validLevel === 'CENTRAL' && parsed.suggestedCentralAuthority) {
          suggestedAuth = controlledAuthorities.find(
            a => a.toLowerCase() === parsed.suggestedCentralAuthority.toLowerCase()
          ) || null;
        }

        return {
          governmentLevel: validLevel as JurisdictionResult['governmentLevel'],
          confidence: (['HIGH', 'MEDIUM', 'LOW'].includes(parsed.confidence) ? parsed.confidence : 'MEDIUM') as JurisdictionResult['confidence'],
          suggestedCentralAuthority: suggestedAuth,
          reason: parsed.reason || 'Based on your question, this request appears to involve government information.',
          needsClarification: validLevel === 'UNCLEAR' || parsed.needsClarification === true,
          clarificationQuestion: parsed.clarificationQuestion || undefined,
          clarificationOptions: Array.isArray(parsed.clarificationOptions) ? parsed.clarificationOptions : undefined
        };
      } catch {
        // Fallback below
      }
    }
  }

  return deterministicJurisdictionFallback(query, controlledAuthorities);
}

function deterministicJurisdictionFallback(query: string, controlledAuthorities: string[]): JurisdictionResult {
  const lower = query.toLowerCase();

  // Strong Central patterns
  const centralRules = [
    { keywords: ['railway', 'train', 'irctc'], authority: 'Ministry of Railways', reason: 'Railways and train operations are under the jurisdiction of the Central Government (Ministry of Railways).' },
    { keywords: ['cybercrime', 'cyber crime', 'ncrb', 'national security', 'mha'], authority: 'Ministry of Home Affairs', reason: 'Cybercrime statistics and national crime records are handled by Central Government bodies under the Ministry of Home Affairs.' },
    { keywords: ['income tax', 'itr', 'cbdt', 'pan card', 'tax refund'], authority: 'Ministry of Finance', reason: 'Income Tax and PAN card administration are managed by the Central Government (CBDT / Ministry of Finance).' },
    { keywords: ['epf', 'provident fund', 'epfo', 'pf withdrawal'], authority: 'Ministry of Labour & Employment', reason: 'Employees Provident Fund (EPF) is governed by a Central Government statutory body (EPFO).' },
    { keywords: ['pm-kisan', 'pm kisan', 'central scheme'], authority: 'Ministry of Agriculture & Farmers Welfare', reason: 'PM-KISAN is a Central Sector scheme funded and managed by the Central Government.' },
    { keywords: ['aadhaar', 'uidai'], authority: 'Ministry of Electronics & Information Technology', reason: 'Aadhaar is issued by UIDAI, a statutory authority established by the Central Government.' },
    { keywords: ['national highway', 'nhai', 'morth'], authority: 'Ministry of Road Transport & Highways', reason: 'National Highways are constructed and maintained by the Central Government (NHAI / MoRTH).' },
    { keywords: ['passport', 'visa', 'external affairs'], authority: 'Ministry of External Affairs', reason: 'Passports and consular services are administered exclusively by the Central Government (Ministry of External Affairs).' }
  ];

  for (const rule of centralRules) {
    if (rule.keywords.some(k => lower.includes(k))) {
      const foundAuth = controlledAuthorities.find(a => a.toLowerCase().includes(rule.authority.toLowerCase())) || rule.authority;
      return {
        governmentLevel: 'CENTRAL',
        confidence: 'HIGH',
        suggestedCentralAuthority: foundAuth,
        reason: rule.reason,
        needsClarification: false
      };
    }
  }

  // Strong State / Local patterns
  const stateLocalRules = [
    { keywords: ['village road', 'panchayat', 'gram sadak', 'bdo', 'tehsildar', 'khasra', 'khatauni', 'land record'], level: 'STATE' as const, reason: 'Village infrastructure, Gram Panchayat works, and land records are administered by State Government and local district authorities.' },
    { keywords: ['police recruitment', 'state police', 'sub inspector', 'constable recruitment'], level: 'STATE' as const, reason: 'Police services and state police recruitment fall under the state executive (State Government).' },
    { keywords: ['ration card', 'ration shop', 'fps allotment', 'pds quota'], level: 'STATE' as const, reason: 'Ration card issuance and Fair Price Shop distribution are managed by State Civil Supplies departments.' },
    { keywords: ['municipal corporation', 'nagar palika', 'property tax', 'street light', 'ward', 'local drainage'], level: 'LOCAL' as const, reason: 'Civic amenities, street lighting, and local sanitation are managed by Urban Local Bodies (Municipalities / Corporations).' },
    { keywords: ['district hospital', 'phc', 'community health center', 'chc'], level: 'STATE' as const, reason: 'Primary Health Centres (PHC) and District Hospitals are managed by State Health departments.' }
  ];

  for (const rule of stateLocalRules) {
    if (rule.keywords.some(k => lower.includes(k))) {
      return {
        governmentLevel: rule.level,
        confidence: 'HIGH',
        suggestedCentralAuthority: null,
        reason: rule.reason,
        needsClarification: false
      };
    }
  }

  // Ambiguous single-concept terms
  if (['hospital', 'school', 'road', 'teacher', 'police', 'pension', 'scholarship'].some(k => lower.includes(k))) {
    return {
      governmentLevel: 'UNCLEAR',
      confidence: 'LOW',
      suggestedCentralAuthority: null,
      reason: 'Your question relates to a subject that could fall under either Central or State Government jurisdiction.',
      needsClarification: true,
      clarificationQuestion: 'Which level of government or organization are you asking about?',
      clarificationOptions: [
        'Central Government (e.g. Central AIIMS, National Highways, Central Schools/KVS)',
        'State Government or Local Body (e.g. State Hospital, District PWD, Gram Panchayat)'
      ]
    };
  }

  // Default fallback
  return {
    governmentLevel: 'UNCLEAR',
    confidence: 'LOW',
    suggestedCentralAuthority: null,
    reason: 'We could not automatically determine whether this request concerns a Central or State authority. Please review your target authority before continuing.',
    needsClarification: true,
    clarificationQuestion: 'Is this information held by a Central Government Ministry or a State Government Office?',
    clarificationOptions: [
      'Central Government Ministry / Department',
      'State Government or Local Authority'
    ]
  };
}

// ─── LANGUAGE DETECTION & TRANSCRIPTION HELPER ───────────────────────────────

export async function detectLanguageAndTranscript(input: string): Promise<{
  detectedLanguage: string;
  transcript: string;
  confidence: 'high' | 'medium' | 'low';
}> {
  if (groq) {
    const messages = [
      {
        role: 'system',
        content: `You are an expert Indian language classifier and RTI text processor.
Given a spoken or typed text from an Indian citizen, identify the primary language used (e.g., Hindi, English, Bengali, Telugu, Marathi, Tamil, Gujarati, Kannada, Malayalam, Punjabi, Odia, Assamese, Urdu).
Return ONLY valid JSON matching this schema:
{
  "detectedLanguage": "Name of language in English e.g. Hindi / Telugu / English",
  "transcript": "Clean transcript text preserving original words and script",
  "confidence": "high" | "medium" | "low"
}`
      },
      {
        role: 'user',
        content: input
      }
    ];

    const content = await createChatCompletion(messages, 0.1);
    if (content) {
      try {
        const parsed = JSON.parse(content);
        return {
          detectedLanguage: parsed.detectedLanguage || 'Hindi',
          transcript: parsed.transcript || input,
          confidence: (['high', 'medium', 'low'].includes(parsed.confidence) ? parsed.confidence : 'high') as 'high' | 'medium' | 'low'
        };
      } catch {
        // Fallback
      }
    }
  }

  // Simple rule-based fallback language detection based on script ranges
  let detected = 'English';
  if (/[\u0900-\u097F]/.test(input)) detected = 'Hindi';
  else if (/[\u0C00-\u0C7F]/.test(input)) detected = 'Telugu';
  else if (/[\u0980-\u09FF]/.test(input)) detected = 'Bengali';
  else if (/[\u0B80-\u0BFF]/.test(input)) detected = 'Tamil';
  else if (/[\u0A80-\u0AFF]/.test(input)) detected = 'Gujarati';
  else if (/[\u0C80-\u0CFF]/.test(input)) detected = 'Kannada';
  else if (/[\u0D00-\u0D7F]/.test(input)) detected = 'Malayalam';
  else if (/[\u0A00-\u0A7F]/.test(input)) detected = 'Punjabi';
  else if (/[\u0B00-\u0B7F]/.test(input)) detected = 'Odia';
  else if (/[\u0600-\u06FF]/.test(input)) detected = 'Urdu';

  return {
    detectedLanguage: detected,
    transcript: input,
    confidence: 'high'
  };
}

// ─── DRAFT TRANSLATION HELPER ────────────────────────────────────────────────

export async function translateRtiDraft(
  questions: string[],
  targetLanguageName: string
): Promise<string[]> {
  if (!questions || questions.length === 0) return [];
  if (targetLanguageName.toLowerCase() === 'english') return questions;

  if (groq) {
    const messages = [
      {
        role: 'system',
        content: `You are an expert translator for legal and government RTI documents in India.
Translate the following numbered RTI questions into ${targetLanguageName}.

CRITICAL RULES:
1. Preserve exact meaning, numbers, dates, expenditure terms, and formal RTI structure.
2. DO NOT translate official English names of Central Government Ministries or Departments into invented script names (keep official names recognizable or in parentheses).
3. Do NOT fabricate or alter any facts.
4. Return ONLY JSON matching: { "translatedQuestions": ["Question 1 translated", "Question 2 translated"] }`
      },
      {
        role: 'user',
        content: JSON.stringify({ questions })
      }
    ];

    const content = await createChatCompletion(messages, 0.2);
    if (content) {
      try {
        const parsed = JSON.parse(content);
        if (Array.isArray(parsed.translatedQuestions) && parsed.translatedQuestions.length > 0) {
          return parsed.translatedQuestions;
        }
      } catch {
        // Fallback
      }
    }
  }

  return questions;
}


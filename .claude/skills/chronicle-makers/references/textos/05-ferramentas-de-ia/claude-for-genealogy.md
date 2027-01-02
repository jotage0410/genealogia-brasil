---
titulo: "Claude for Genealogy: The Researcher's Guide to Anthropic's AI"
resumo_pt: "Guia do Claude: pontos fortes, cuidados e configuração em 30 minutos."
autor: "Denyse Allen"
publicado: 2026-05-23
atualizado: 2026-06-09
categoria_no_site: "AI Tools"
palavras: 1251
fonte: https://chroniclemakers.com/claude-for-genealogy/
---

# Claude for Genealogy: The Researcher's Guide to Anthropic's AI

*Claude for genealogy: how to use Anthropic's AI for reading old records, building proof arguments, and writing family history stories.*
Claude is the AI most family historians end up using once they try it.

[The other tools are excellent at specific things.](../04-pesquisar-com-ia/ai-genealogy.md) Claude is the one researchers stay with for the work that matters most — building research arguments, and writing the family stories the records support.

This guide is what I tell people who ask me where to start with Claude.

## What Claude actually is

Claude is the LLM, AI assistant made by Anthropic. It runs at claude.ai in your browser and inside an app on your phone. The current flagship model is Claude Opus 4.7, and Sonnet 4.6 model specializing in writing, and a Haiku model for quick tasks.

You type a question or paste a document. Claude reads it and responds in conversation. It can read images, transcribe handwriting, summarize long records, draft research plans, and write narrative prose in your voice.

The free version gives you access to a smaller model with daily message limits. The paid Claude Pro plan ($20 a month) unlocks Opus 4.7, Custom Skills, Claude Cowork, Claude Code, longer message limits, and the Projects workspace.

For most family historians, a paid Claude subscription is worth the cost within the first week.

> 👉
>
> Anthropic announced it's first Mythos-class model Fable 5 on June 9, 2026. [Here is what that means for family historians.](claude-fable-5-family-history.md)

## Three things Claude is genuinely good at for genealogy

### 1.Comparing historical records

Claude reads cursive handwriting on old documents and puts them into comparison charts in minutes. Tasks like this used to take me a whole day. I gave it 11 tax records and it transcribed them then laid them out in a table so I could see the changes across time. This kind of analysis —download images, transcribe the records, arrange information in formatted table — would take me an entire day to set up and do before AI.
> **[Conteúdo da imagem, transcrito]**
>
> Property & Wealth Trajectory
>
> | Year | Acres | Livestock | Saw Mill | Valuation/Tax | Event |
> | --- | --- | --- | --- | --- | --- |
> | 1762 | 245 (Berks) | — | — | £700 purchase | Buys first farm at ~25 |
> | 1768 | 200 (Berks) | 10 cattle, 3 horses | — | Tax: 14 | Established farmer, 6 years in |
> | 1779 | 141 (Berks) | 16 cattle, 5 horses | Yes (£210) | Total: £3,805 | Peak Berks valuation; mid-war |
> | 1781 | 141 (Berks) | 5 cows, 5 horses | Not listed | Total: £277 | War winding down |
> | 1783 | 142 (Berks) | 7 cows, 5 horses | Not listed | Total: £321; 9 persons | Last full year in Berks |
> | 1785 | 200 (Northampton) | 3 cows, 7 horses | Included in deed | £1,900 specie purchase | Buys Williams Twp farm w/ mill |
> | 1788 | 200 (Northampton) | 8 cattle, 5 horses | — | Val: 54; Tax: 2.6 | Herd rebuilt at new farm |
> | 1789 | 200 (Northampton) | 6 cattle, 6 horses | — | — | Still taxed in Berks too |
> | 1790 | 200 (Northampton) | — | — | Rate: 34; Tax: 13.6 | Top-tier taxpayer |
> | ~1799 | 200 (Northampton) | — | — | Mortgage: £255 | Borrows against farm |
> | 1806 | 280 (Northampton) | — | — | Sale: £4,000 | Sells everything; moves to Centre Co. |

What this changes: hours of squinting at faded ink turn into minutes. You still verify every name and date — that part of the work does not go away. But the slow translation from cursive to readable text is no longer the bottleneck.

### 2.Building proof arguments from scattered evidence

Claude is good at the genealogist's hardest task. You have ten records that mention three people who might be the same person. You suspect a parent-child link based on land patterns and witness names. You need to lay out the evidence cleanly and write the conclusion.

Paste your sources into Claude. Ask it to identify the connections and gaps. Claude will surface what you missed, organize the timeline, and draft the proof argument in clear prose.

Here's a research plan I created with Claude for my Revolutionary War ancestor Stephen Crumrine for one (of many!) questions about his life. It organized what I had to prove Stephen's death date and surfaced the existing conflict.
> **[Conteúdo da imagem, transcrito]**
>
> Research Question: When and where did Captain Stephen Crumrine (Krumrein) die? The question is narrow on purpose. It does not ask about his life, service, property, or family. It asks only: what is the date and place of death, and what primary evidence confirms it?
>
> Prior Conflict
>
> | Source | Claimed date | Claimed location |
> | --- | --- | --- |
> | SAR Application (Lederer, 1962) | 1792 | Centre County, PA |
> | DAR Application (Potter, 1998) | 10 April 1812 | Williams Twp, Northampton Co., PA |
>
> The SAR and DAR disagreed on both the year and the location. Twenty years separate the claimed dates; an entire county separates the claimed locations.
>
> Current Working Answer: April 1812, Haines Township, Centre County, Pennsylvania. Supported by four independent record streams:
>
> | Evidence | Record | What it shows |
> | --- | --- | --- |
> | 1800 US Federal Census | Source 3 | Stephen alive, Williams Twp — directly contradicts SAR's 1792 |
> | 1810 US Federal Census | Source 5 | Stephen alive, Haines Twp, Centre Co. — places him in Centre County near end of life |
> | Estate file, Case #2542, Centre Co. | Source 17 | Catharina's renunciation dated April 18, 1812 describes Stephen as deceased; administration bond: "late of Haines Township"; died intestate; sons Henry and Adam administer |
> | Catharina Krumrein's will, Centre Co., 1816 | (referenced, not yet in hand) | Names Stephen as pre-deceased; consistent with her outliving him by ~4 years |

You check every source. You decide what the conclusion is. Claude does the structural work that takes hours and produces something you can read and refine.

### 3.Writing the family story the records support

This is what Claude does that no other tool does as well. Once you have the proof argument and the source notes, Claude can draft a chronicle in your voice — not a generic AI essay.

You teach it your voice by feeding it examples of your existing writing. You give it the research summary and the scope of the story. Claude drafts a narrative grounded in evidence with the rhythm of how you actually write.

The first draft is scaffolding. You rewrite every sentence in your own voice. The point is not that Claude writes the chronicle for you. The point is that you stop facing a blank page and start with structure you can shape.

## Three things to be careful about with Claude

### 1.It trains on your data by default now

In September 2025, Anthropic changed its default settings. [Claude now uses your conversations to train future models unless you explicitly turn that off.](../08-privacidade-e-golpes/is-ai-safe-genealogy.md)

Go to Settings → Privacy → uncheck the data training option. Do this on day one before you upload any sensitive family information or DNA data.

If you want to use Claude for a one-off conversation without it being saved to your history, use Incognito mode. Click the icon next to your prompt input and the chat will not be stored.

### 2.Message limits hit faster than you expect

Even on Claude paid plans, the daily limits are real. A long research session uploading multiple documents, asking follow-up questions, and iterating on a draft can hit the cap by mid-afternoon.

[The workaround is to break long projects into separate Projects](../02-pesquisar/ai-organize-genealogy-research.md) (Claude's workspace feature). Each Project keeps its own context. You can return to it without re-uploading the source files.

### 3.The response sounds good no matter if it's right or wrong

Claude assembles information in tenths of a second and with speed can come mistakes. All LLMs are known to insert information to something that makes sense, but is not correct. In my experience when confronted, Claude immediately rechecks and self-corrects which increases my confidence in the long run.

The verification step is yours. Every citation needs a source check. Every date needs a record confirmation. Claude is the research partner who never sleeps — not the authority who is always right.

## The under-30-minute setup for genealogy

This is the workflow I use myself and recommend to every Chronicle Makers member starting with Claude.

**Step 1: Sign up for Claude Pro at claude.ai.** Use the email address you check daily. The free version is fine for testing but does not give you the Opus 4.7 model that handles serious genealogy work.

**Step 2: Turn off data training.** Settings → Privacy → uncheck the "Help improve Claude" option. Do this before uploading any family information.

**Step 3: Create your first Project.** Click "Projects" in the sidebar. Name it for the research problem you want to work on first — *Crumrine Family Pennsylvania* or *Wilmer Dairy Farm Bankruptcy*, whatever your current focus is.

**Step 4: Upload your source documents to the Project.** PDFs of records, photos of documents, your existing research notes. Claude reads them and keeps them in context for every conversation in that Project.

**Step 5: Start with a clear question.** Not "tell me about my ancestor." Ask something specific: *"Based on these three records, what is the strongest evidence that John and James are brothers?"* or *"Transcribe this 1820 land deed and flag any words you cannot read with confidence."*

**Step 6: Check each source cited (like you always have).** Every name. Every date. Every citation. Claude is helpful when you treat it as a research partner, not as an authority.

## When to use Claude vs. another AI tool

Claude is the right tool for assembling timelines, proof arguments, narrative writing, and any task where you need a partner that holds long context across a conversation.

[ChatGPT is faster for quick lookups and has stronger image generation if you need it.](chatgpt-for-genealogy.md) [Gemini has better spatial grounding for reading and transcribing complex historical document layouts.](gemini-for-genealogy.md) [Perplexity is the right tool when you need cited sources from across the web.](perplexity-for-genealogy.md)

For most family historians most of the time, Claude is the daily driver. The other tools are specialists.

If you are starting from zero and can only learn one AI for your genealogy work, learn Claude first. The skills transfer to every other tool. The workflow patterns — Projects, careful verification, voice-matched writing — are the foundation of using AI well.

---
© PA Ancestors LLC e Denyse Allen. Original: https://chroniclemakers.com/claude-for-genealogy/

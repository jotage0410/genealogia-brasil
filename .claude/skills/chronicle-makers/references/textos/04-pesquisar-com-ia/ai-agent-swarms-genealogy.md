---
titulo: "AI Agent Swarms for Genealogy: What They Are and What They Give You"
resumo_pt: "Enxames de agentes de IA montando árvores: o que são e o que devolvem."
autor: "Denyse Allen"
publicado: 2026-12-26
atualizado: 2026-12-26
categoria_no_site: "Research with AI"
palavras: 1342
fonte: https://chroniclemakers.com/ai-agent-swarms-genealogy/
---

# AI Agent Swarms for Genealogy: What They Are and What They Give You

*What people did with AI agent swarms on their family trees in December 2026, and a prompt you can use to kick one off.*
An AI agent swarm is a group of AI agents working on the same job at the same time. In the week around Christmas 2026, people turned them loose on their family trees, and X (formerly Twitter) filled up with the results.

Here's what an AI agent swarm is, what people did with one, and what they got back. At the end I'll tell you how to create one and make the best use of it.

## What an AI agent swarm is

An AI agent is an LLM with tools. You give it a goal, and it picks its own next steps, and works until it reaches the goal. That's not the same as [the agent genealogists have always hired](ai-agent-genealogy.md) to pull a deed from a distant courthouse.

A swarm is several of those at once. One lead agent splits up the job and hands a piece to each of the others. They search on their own, report back, and the lead writes it up. Anthropic, the company behind Claude, [describes its own research system](https://www.anthropic.com/engineering/multi-agent-research-system) this way. The new Claude Projects is set up with an orchestrator and sessions, similar to the swarm idea.

**A swarm is one job split among many searchers, with one agent writing the answer.** So what you read at the end is a report built from other reports. It also costs more. Anthropic says these systems use about 15 times the tokens of a regular chat, and tokens are what you pay for or run out of.

## What people did with them

Most people started with very little. Steve Ruiz, founder of tldraw, [said names, birthdays and a region](https://x.com/steveruizok/status/2134999085371257002) for you and your parents would do. Ruiz put the cost of one run at about $60.

Jakub Kralka wasn't sure of a great-grandfather's first name one morning. By the next day, Kralka had posted [a family line back to 1691](https://x.com/jakubkralka/status/2136861121977942525) (in Polish), with a video showing the effort the AI put in. Claude did most of the work, with Gemini and ChatGPT helping, and it started from what the family had on hand at the holidays.

**Genealogy has always taken effort as a sign of thoroughness. That effort used to be time, and now it's tokens.**

Alex Volkov, host of the ThursdAI podcast, [started with two screenshots and seven agents](https://x.com/altryne/status/2135834412248174857), each with its own question. About 39 hours in, they had a likely twin nobody in the family knew about. They spotted it by looking at the pages on either side of a match, which is what a good researcher already does with microfilm images.

Mario Filho went the other way. Filho ran a swarm for three hours to support [one baptism from the 1600s](https://x.com/mariofilhoml/status/2136241330300895310). It threw out a convincing theory about the godfathers and turned up a new lead.

Each person picked a goal and their AI tool determined the method and did the searches with little supervision. The results were handed to them to review along with the method used.

## What you get back

You get something that looks astoundingly good: a chart, a website, a page on each ancestor. You also get a lot to check, whether it took one agent or fifty. Matt Prusak's tree [went from 64 direct ancestors to more than 400](https://x.com/MattPrusak/status/2136500665006575646) in three days. Then came the harder part, working out how much of it was useful. Prusak's tree cited one old book in over a dozen files, and the family isn't in it.

Sometimes you get a blank. One person told me four swarms ran for an hour and found no source for one ancestor's mother. That type of work is useful if a research log is kept, because it tells you to go look somewhere the agents can't.

And there are a lot of those places. Ancestry and MyHeritage [bar automated tools in their terms](ai-agents-genealogy-sites.md) (although judging by what is posted on X people are having their agents work these sites anyway), and plenty of records are still in a courthouse basement where nobody has scanned them.

What a swarm brings back is what I call a First Look: what's already online about your family, gathered in one place. That's useful, and I consider it step one.

## How to create a swarm

A lot of family historians who are curious about AI are wondering if an AI agent swarm can help them. I'll show you how to run one for one ancestor.

I like Claude Projects for this, because the work stays in one place and I can revisit it. You can see what each search was asked to do, steer it while it runs, and go back and review it later.

Most of what I saw on X came down to something like this:

> Here's my parents' information. Now take my family tree back as far as you can go.

The person then walked away and Claude or Codex just worked on it, spending hundreds of dollars in tokens. If you want to do your whole tree as far back as AI thinks it can go, I'm not going to stop you. I just hope you check every source and connection. (No one wants a [Gustave Anjou Method Tree](../03-provar-e-checar/before-you-share-ai-family-tree.md)). Each generation rests on the one before it, so one wrong parent sends every search after it into someone else's family. So that mistake in your great-grandparents' generation means you just wasted tokens on all the ones after it.

Here's the same research method with a smaller job:

> Find what's already published online about [name], born about [year] in [place], died [year]. Split this into separate searches and run them at the same time: family trees, books and county histories, newspapers, cemeteries, and archives. Use only free, public websites that allow automated tools. Don't sign in to anything. Give me one list with a link for every item, what it says, and where the sources disagree. Keep people with the same name separate, and tell me which searches found nothing.
> **[Conteúdo da imagem, transcrito]**
>
> Find what's already published online about George Geiger, born about 1856 in Georgia, died 1937 in PA. Split this into separate searches and run them at the same time: family trees, books and county histories, newspapers, cemeteries, and archives. Use only free, public websites that allow automated tools. Don't sign in to anything. Give me one list with a link for every item, what it says, and where the sources disagree. Keep people with the same name separate, and tell me which searches found nothing.
>
> Resposta: "I'm starting the five George Geiger searches now, and you'll get one combined list back."

*The prompt above shown as the first prompt in a new Claude Project with Claude as orchestrator.*

**The first prompt asks for a bigger tree. The second asks for a list you can check.** It names one person, says where to look, and tells you what wasn't found.
> **[Conteúdo da imagem, transcrito]**
>
> Tarefas concluídas:
>
> - Check what the project already knows about him (nothing saved yet)
> - Search family trees (nothing on him)
> - Search books and county histories (nothing on him)
> - Search newspapers (obituary and eight earlier items found)
> - Search cemeteries (nothing on him)
> - Search archives (state death index entry found)
> - Check the links, separate same-name men, and compare conflicts
> - Deliver one list

*Claude's self-generated working task list in the session, for the project kicked-off above.*
> **[Conteúdo da imagem, transcrito]**
>
> Searches that found nothing on him
>
> - Family trees: no match on the pages I could open.
> - Books and county histories: no match. Google Books and HathiTrust would not load, so this search is thin.
> - Cemeteries: no match in the few online transcriptions I read, and I found no open burial list for Gulph cemetery.
>
> Not searched
>
> - Ancestry, MyHeritage, Find a Grave, BillionGraves, FamilySearch, Newspapers.com and the National Archives catalog were blocked to automated tools, needed a sign-in, or were left out under your rules.
> - Chronicling America would not load. Georgia Historic Newspapers reported 647 hits for the name, but I couldn't filter them or read the pages.

*And given these results, the value of paying tokens for AI agents to do this work is not here, unless you violate the TOS for websites and use agents to do the searching.*

Start your research with someone who has died, and leave living relatives out of it. Save the list, including the searches that came up empty. That's the start of your research log.

## What you can do with it

If [a swarm built your tree this month](../03-provar-e-checar/before-you-share-ai-family-tree.md), you have a stack of leads you didn't have at Thanksgiving. Start with the parent and child closest to you, open the records yourself, and write what you find in a [Making Log](../02-pesquisar/making-log.md).

You'll find errors, and so does everyone who does this. My own tree had Stephen Crumrine dead in 1792 for decades—and [he's in the 1800 and 1810 censuses](../03-provar-e-checar/revolutionary-war-ancestor-death-date-error.md). Correcting it was done through close examination of the records themselves. My tree had gotten that date copying over data from someone else's tree almost a decade ago.

And if you haven't tried an AI swarm, you're not behind. Pick one ancestor and one question. You can start there with any tool, or with none.

## Follow up on your own

- [AI for Genealogy: The Complete Guide](ai-genealogy.md), with everything I've written about it in one place
- [How Anthropic built its multi-agent research system](https://www.anthropic.com/engineering/multi-agent-research-system), if you want to see how a swarm works from the inside
- [Hannah Frankman Hood](https://x.com/HannahFrankman/status/2136157199541870969), on what happened when the research piled up and "kinda turned into a mess"
- [Stas Kulesh](https://x.com/staskulesh/status/2135848033678172543), on picking up where a father's years in the archives left off

*The Making Log is a Chronicle Makers framework, created by Denyse Allen.*

---
© PA Ancestors LLC e Denyse Allen. Original: https://chroniclemakers.com/ai-agent-swarms-genealogy/

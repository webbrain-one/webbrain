---
title: >
  When An Agent Cleans Your Feed: What The December X Unfollow Purge Actually Shows
slug: agent-run-social-feed-cleanup
sortOrder: -1310
date: 2026-12-29
readTime: 6 min read
description: >
  A high-profile executive reported handing his X following list to an AI agent — roughly 3,400 account changes in three batches, one account left. What the episode tells us about agent-run account management, what the monitoring data can and cannot prove, and where the real risks sit.
excerpt: >
  The "Great Christmas Purge" saw an estimated 3,400 unfollows or soft-blocks logged against one executive's X account in late December 2026, reportedly done by a programmed agent. The interesting part is not the gossip; it is what feed-scale account automation now looks like, and what it still cannot be trusted to do.
titleTag: >
  Agent-Run Social Feed Cleanup: The December X Purge - WebBrain Blog
ogTitle: >
  When An Agent Cleans Your Feed: What The December X Unfollow Purge Actually Shows
ogDescription: >
  An agent reportedly removed thousands of follows in three batches, leaving a single account. The timeline, the unfollow-versus-block ambiguity, and the honest caveats about delegating social accounts to AI agents.
twitterTitle: >
  An Agent Cleaned A Feed Of 17 Years In Three Batches
twitterDescription: >
  ~3,400 reported unfollows or soft-blocks, one survivor, and a monitoring bot trying to make sense of it. What agent-run account management actually implies.
keywords:
  - AI agents
  - agent automation
  - social media automation
  - X unfollows
  - soft-block
  - feed curation
  - browser agent
  - account management
  - agent safety
tags:
  - ai-agents
  - automation
  - social-media
  - x
  - agent-safety
html: true
lede: >
  **In late December 2026, one of the most-followed executives in tech handed his X feed to an agent.** What began as rumor — apparent unfollows of several prominent CEOs, fueling talk of falling-out — resolved (partly) into a stated explanation: a programmed agent doing "holiday cleaning" on a following list built over 17 years. The episode is a useful, concrete case study in the newest category of agent work: not writing, not coding, but *managing an account at scale* — with all the ambiguity that implies.
---

## What actually happened, as far as the record goes

Public monitoring accounts — notably the automated tracker Big Tech Alert — logged a wave of changes to the Salesforce CEO's X activity across the holiday period. No official audit from X exists; every number below comes from that third-party monitoring, so treat it as estimates of *appearance*, not confirmed actions.

| Date (2026) | Reported activity |
|---|---|
| Dec 19 | ~400 apparent unfollows in a few hours, many high-profile |
| Dec 24 | ~2,000 further apparent soft-blocks or unfollows |
| Dec 26 | ~1,000 more apparent soft-blocks or unfollows |
| Dec 28 | Public statement: an agent was programmed to unfollow everyone except one account, framed as "holiday cleaning" after 17 years on the platform |

Taken together, the monitoring described roughly 3,400 account-level changes in three batches. Because the changes were batched and the affected parties began publicly noting mutual unfollows, speculation ran ahead of facts: were prominent tech and political figures being deliberately cut? The stated explanation was far more mundane — a feed reset, executed by an agent, keeping a single followed account.

## Unfollow, soft-block, and why the data is murkier than it looks

The technical detail that makes this story instructive is the difference between two actions that look identical from the outside:

- **Unfollowing** is one-directional: the account stops seeing another account's posts, and the other side's follower count is untouched. A monitoring bot can only detect it if it watches both directions.
- **Blocking** is bilateral: it severs the connection both ways. X's own behavior is that blocking an account you currently following causes both accounts to unfollow each other — a mutual unfollow is therefore a telltale sign of a block, not of a mutual falling-out.

Most of the reported changes appear to have been soft-blocks, which is why a careful tracker hedged its language and why a headline like "three CEOs unfollowed him" was never actually established. On X, discovering that two accounts no longer follow each other does not tell you *who* initiated it or *how*. An agent that resolves "clean up my feed" into block operations instead of unfollow operations produces a completely different social outcome than the user intended — and from the outside, the two are nearly indistinguishable.

That is the core lesson for anyone delegating account work to agents: **agents act through whatever primitive the platform exposes, and the primitive carries semantics the human never specified.**

## Feed management is becoming a real agent workload

Strip out the celebrity and this is a legitimate, growing category of agent use: personal account maintenance. Following lists are a decade-scale artifact almost nobody curates by hand anymore. Unfollow-boards, "who unfollowed me" trackers, and bulk-audit tools have existed for years as deterministic scripts; what changed is that a general agent — one that browses, reasons about intent, and operates a logged-in session — can now do the job end to end from a plain-language instruction.

Browser agents in particular make this trivially possible, for better and worse: they already hold the session, already can click at scale, and already can be told "keep only X." A task that would take a human dozens of tedious hours takes an agent minutes — and a misread instruction propagates just as fast. The same capability that lets an agent prune a feed lets it perform the action the wrong way, at the wrong scale, on an account with millions of readers on the other side.

This is exactly the consent-and-irreversibility problem we have warned about before ([Five things you shouldn't do with WebBrain](/blog/five-things-you-shouldnt-do-with-webbrain) covers the guardrail logic; [Apocalypse Mode](/blog/why-we-built-apocalypse-mode) is the other end of the same spectrum — agents should be powerful, but the blast radius of a mistake is what actually matters). Bulk account actions are near-irreversible in a social sense: you can re-follow 400 accounts, but the monitoring bots and the unfollowed people have already seen it.

## What the episode does *not* show

Honesty requires listing the limits of this evidence:

1. **No confirmation of the tool.** Neither the software used nor its exact behavior was identified. "I programmed an agent" could mean anything from a scripted API sweep to a full autonomous browsing agent. The public record does not say.
2. **Monitoring counts are estimates.** ~3,400 changes is one automated account's reading of visible signals, not an audit. Some "unfollows" may be blocks; some apparent changes may be artifacts.
3. **Intent is unverifiable.** The stated explanation arrived *after* the changes and after the speculation. It is consistent with the observed pattern, but it does not prove the agent ran autonomously rather than executing a deterministic script.
4. **Ethics framing was asserted, not demonstrated.** Statements that AI should "take care of these things and be held responsible" describe an aspiration. In practice, responsibility for an agent's bulk actions currently lands entirely on the account owner — which is how it should be.

## Bottom line

The December purge is the first mainstream, high-visibility instance of an agent doing *account management* rather than content work, and it lands on the right side of a useful line: the action was plausible, personal, and explicable — which makes it a template others will copy. The caution it carries is the one that matters most for agent design: platforms expose primitives (follow, unfollow, block) with social semantics the principal never sees, a batch of thousands makes every small error public, and third-party monitoring turns private housekeeping into a news cycle within hours. Feed cleanup is a genuinely good agent task — precisely because it is low-stakes *if scoped*. A reset of your own following list, with explicit allow-lists and dry-run confirmation, is exactly what browser agents should be able to do. An unscoped "simpler feed" instruction executed at 3,400-account scale is a preview of how quickly a reasonable goal becomes a public incident. Agents can clean your feed; the responsibility for what "clean" means is, and remains, human.

# Reply templates

Ready replies for each kind of request. Replace what's in `{braces}` and delete what doesn't apply. To have
them one click away in Gmail: *Settings → See all settings → Advanced → Templates: Enable*, then save each
one with *Compose → ⋮ → Templates → Save draft as template*.

The tone is the site's: short sentences, no promises that can't be measured. The Spanish versions are in
[docs/es/plantillas.md](../es/plantillas.md).

## Quote

> **Subject:** Your quote request: {project}
>
> Hello {name},
>
> Thanks for writing. We read your request, and to give you a fixed price we still need:
>
> - {question 1}
> - {question 2}
>
> If it's easier, we can talk it through in a free 30-minute call: https://meowpany.us.ci/en/book/
>
> With that we send the written scope and, from the moment we agree on it, within 24 hours you can try a
> working first version, free. Don't like it? Don't pay.
>
> The Meowpany

## Free first version

> **Subject:** Your first version: what we need to start
>
> Hello {name},
>
> To build your first version within 24 hours, let's confirm the essentials:
>
> 1. What a user must be able to do on day one: {short list}.
> 2. What stays out of this first version: {short list}.
> 3. Any logo, colours or copy you want us to use (if you have none, we use placeholders).
>
> As soon as you confirm, we start. You can follow progress on your private page, the link in our first
> email.
>
> The Meowpany

## Proposal

> **Subject:** Proposal for {project}
>
> Hello {name},
>
> Here is the proposal, with every function of the system, the hours, the timeline and the price:
>
> {link from /en/estimate/ copied with "Copy link"}
>
> We sized it with function points, a standard method; the same page explains where each number comes
> from. It includes {support plan}, and the code is yours.
>
> The proposal is valid until {date}. If you'd like to adjust anything, reply to this email or book 30
> minutes: https://meowpany.us.ci/en/book/
>
> The Meowpany

## Audit

> **Subject:** The audit of {site}
>
> Hello {name},
>
> We saw you audited {site} with our tool. It scored {score} out of 100 on mobile, and what costs it the
> most is {main issue}.
>
> The full report is still here: {report link}
>
> Your current provider can make several of these fixes with that report. If you'd rather we do it, we can
> show you an improved version within 24 hours, at no cost.
>
> The Meowpany

## Booked call

The system already sends the invitation with the Meet link and a reminder the day before. Reply only if
there is something to prepare:

> Hello {name}: to make the most of our call on {day}, please have {what} at hand if you can. See you then.

## Partner program

> **Subject:** The Meowpany partner program
>
> Hello {name},
>
> Thanks for your interest. The terms are at https://meowpany.us.ci/en/partners/. In short:
> {current terms}.
>
> If that works for you, your referral link is {link}. Every client who arrives through it is recorded under
> your name.
>
> The Meowpany

## No reply

Send once, after 4 business days:

> **Subject:** Re: {previous subject}
>
> Hello {name}: just in case our last email got lost. If you're no longer interested, there's no need to
> reply; if you are, we'll pick up where we left off.

## Saying no

> Hello {name}: thanks for thinking of us. This project isn't something we can do well {short reason:
> timeline, technology, size}. We'd suggest {alternative, if any}. If you ever need {what we do}, we'd be
> glad to help.

## First contact with a prospect

`npm run prospect` writes this message for each site; see [operations.md](operations.md#finding-prospects).

---
title: "A first responder model for production software"
date: 2019-07-11 15:00:00 -07:00
---

Following up on [my Open Repositories talk]({% post_url 2019-06-12-why-repository-sustainability-matters %}) about sustaining the Stanford Digital Repository: my team recently approved and published a "first responder" model for maintaining our production software. The [video of the talk](https://lecture2go.uni-hamburg.de/l2go/-/get/v/24822) is up, too, if you missed it.

Every member of the infrastructure team rotates through the first responder role, a week at a time. The first responder handles the recurring maintenance that keeps our applications healthy—merging and deploying the weekly dependency updates across our codebases, for instance—and keeps an eye on error monitoring, the team's Slack channels, and email for production issues, so that the rest of the team can stay focused on project work. The point is to share the responsibility for production issues across the team in a planned way. Put simply, maintenance becomes somebody's job every week rather than everybody's job some of the time.

A few details matter:

1. **First responder isn't on call.** The role covers the responder's normal working hours, not nights and weekends. (The idiosyncratic name is intentional.)
2. **Triage is timeboxed.** The first responder investigates a problem for a limited time, asks teammates with relevant expertise for help, and files a ticket unless there turns out to be no problem or the fix is as quick as writing the ticket.
3. **Prioritization belongs to management**, not to the first responder, though the responder supplies the data that informs it: how severe the problem is, whether there's a workaround, and how many people and resources it affects.
4. **Documentation improves as a side effect.** A first responder will likely end up investigating unfamiliar applications, which is good for cross-training, and missing or outdated documentation gets fixed by the person who just tried to use it.

The [document](https://github.com/sul-dlss/DeveloperPlaybook/blob/main/infrateam_first_responder.md) lives in our developer playbook.

Big ups to Naomi Dushay and John Martin for taking the lead on this!

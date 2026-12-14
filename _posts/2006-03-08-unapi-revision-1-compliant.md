---

title: unAPI revision 1-compliant
wordpress_id: 29
wordpress_url: https://mike.giarlo.name/blog/2006/03/08/unapi-revision-1-compliant/
date: 2006-03-08 00:04:33 -05:00
---
I noticed [Dan Chudnov's earlier note](http://onebiglibrary.net/projects/unapi/unapi-info "dchud's unAPI.info announcement") about the launch of the [unAPI website](http://unapi.info/ "unAPI.info") and noted in particular the [unAPI revision 1 specification](http://unapi.info/specs/ "unAPI revision 1 spec").  I decided to give Technosophia a run through some error cases and some of the errors came up as 400 where they should have been 404 or 406.  I made a few minor tweaks to [pbinkley's unAPI WordPress plug-in](http://www.wallandbinkley.com/quaedam/?p=59 "unAPI WP plugin") and I believe Technosophia is now fully compliant with unAPI revision 1.

Here are the test cases I used:

- /unapi.php **200 Ok**
- /unapi.php?uri=oai%3Alackoftalent.org%3Atechnosophia%3A25 **300 Multiple Choices**
- /unapi.php?uri=oai%3Alackoftalent.org%3Atechnosophia%3A25&format=mods **200 Ok**
- /unapi.php?uri=oai%3Alackoftalent.org%3Atechnosophia%3A25&format=BADFORMAT **406 Not Acceptable**
- /unapi.php?uri=BADURI&format=mods **404 Not Found**
- /unapi.php?format=mods **400 Bad Request**

Woohoo?

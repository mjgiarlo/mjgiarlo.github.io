---

title: unAPI revision 1-compliant
wordpress_id: 29
wordpress_url: https://mike.giarlo.name/blog/2006/03/08/unapi-revision-1-compliant/
date: 2006-03-08 00:04:33 -05:00
---
I noticed <a title="dchud's unAPI.info announcement" href="http://onebiglibrary.net/projects/unapi/unapi-info" target="_blank">Dan Chudnov's earlierÂ note</a> about the launch of the <a title="unAPI.info" href="http://unapi.info/" target="_blank">unAPI website</a>Â and noted in particular the the <a title="unAPI revision 1 spec" href="http://unapi.info/specs/" target="_blank">unAPI revision 1 specification</a>.Â  I decided to give Technosophia a run through some error cases and some of the errors came up as 400 where they should have been 404 or 406.Â  I made a few minor tweaks to <a title="unAPI WP plugin" href="http://www.wallandbinkley.com/quaedam/?p=59" target="_blank">pbinkley's unAPI WordPress plug-in</a>Â and I believe Technosophia is now fully compliant with unAPI revision 1.Â

Here are the test cases I used:
<ul>
 <li>/unapi.php
<strong>200 Ok</strong></li>
 <li>/unapi.php?uri=oai%3Alackoftalent.org%3Atechnosophia%3A25
<strong>300 Multiple Choices</strong></li>
 <li>/unapi.php?uri=oai%3Alackoftalent.org%3Atechnosophia%3A25&format=mods
<strong>200 Ok</strong></li>
 <li>/unapi.php?uri=oai%3Alackoftalent.org%3Atechnosophia%3A25&format=BADFORMAT
<strong>406 Not Acceptable</strong></li>
 <li>/unapi.php?uri=BADURI&format=mods
<strong>404 Not Found</strong></li>
 <li>/unapi.php?format=mods
<strong>400 Bad Request</strong></li>
</ul>
Woohoo?

Â

# Rebuilds index.html by inlining src/core.js into src/page.html.
core = open('src/core.js').read().replace("if (typeof module !== 'undefined') module.exports = BS;", "")
page = open('src/page.html').read().replace('/*CORE*/', core)
open('index.html', 'w').write(page)
print('index.html rebuilt')

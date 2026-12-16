from pathlib import Path
from base64 import b64encode
import re
root=Path(__file__).resolve().parent
def read(name):
 return (root/'web'/name).read_text()
html=read('index.html')
html=re.sub(r'<link .*?</head>', '<style>'+read('style.css')+'</style></head>',html)
lib=b64encode((root/'web'/'three.module.min.js').read_bytes()).decode()
code='import * as T from "data:text/javascript;base64,'+lib+'"\n'
for src in ['merge.js','rules.js','game.js']:
 code+='\n'.join(line for line in read(src).splitlines() if not line.startswith(('import ', "if('serviceWorker'")) )+'\n'
html=html.replace('<script type="module" src="game.js"></script>', '<!--'+read('THREE-LICENSE')+'--><script type="module">'+code+'</script>')
(root/'Skyhop.html').write_text(html)

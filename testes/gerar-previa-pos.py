# Gera as prévias de /previa-pos/ (sessao, obrigado, completo) a partir das páginas reais.
# Uso: python3 testes/gerar-previa-pos.py
import re,sys
raiz='/home/user/teste-metodo-intimidade/'
for pag in ['sessao','obrigado','completo']:
    h=open(raiz+pag+'/index.html',encoding='utf-8').read()
    h=re.sub(r'(src|href)="\.\./', r'\1="../../', h)
    h=re.sub(r'src="([a-z0-9-]+\.js)"', r'src="../../'+pag+r'/\1"', h)  # scripts da própria pasta (completo/app.js etc.)
    h=re.sub(r'<meta name="robots" content="[^"]*">', '<meta name="robots" content="noindex,nofollow">', h)
    h=h.replace('<link rel="preconnect" href="https://www.metodointimidade.com.br">\n','')
    assert h.count('noindex,nofollow')==1
    h=re.sub(r'<head>', '<head><script src="../simulador.js"></script><!-- PRÉVIA: cópia de /'+pag+'/ sem servidor, sem pixel e sem pagamento. Se mudar a página real, rode de novo testes/gerar-previa-pos.py -->', h, count=1)
    h=re.sub(r'<title>', '<title>PRÉVIA · ', h, count=1)
    import os; os.makedirs(raiz+'previa-pos/'+pag, exist_ok=True)
    open(raiz+'previa-pos/'+pag+'/index.html','w',encoding='utf-8').write(h)
    print(pag, 'ok')

# Junta os quadros renderizados (PRE_dir_quadro.png) em uma folha por animação: linhas = 8 direções, colunas = quadros.
#   python3 empacotar.py ENTRADA_DIR SAIDA_DIR anim1:n1 anim2:n2 ...
import sys, os
from PIL import Image
ENT, SAI = sys.argv[1], sys.argv[2]; os.makedirs(SAI, exist_ok=True)
C = int(os.environ.get('CEL', '256'))
for arg in sys.argv[3:]:
    nome, n = arg.split(':'); n = int(n)
    folha = Image.new('RGBA', (C * n, C * 8))
    for d in range(8):
        for q in range(n):
            im = Image.open(f'{ENT}/{nome}_{d}_{q:02d}.png').convert('RGBA')
            if im.size[0] != C: im = im.resize((C, C), Image.LANCZOS)
            folha.alpha_composite(im, (q * C, d * C))
    folha.save(f'{SAI}/{nome}.webp', quality=88, alpha_quality=95, method=6)
    print(nome, folha.size, os.path.getsize(f'{SAI}/{nome}.webp') // 1024, 'KB')

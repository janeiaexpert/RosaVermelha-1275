# Rosa 3D — Design System

Portfólio criativo 3D: uma rosa vermelha romântica em cena, câmera controlada pelo mouse, pétalas caindo e música suave.

## Vibe
Romântico, cinematográfico, íntimo. Fundo escuro que faz a rosa brilhar. Luz suave e quente, névoa sutil, pétalas flutuando. Silêncio elegante com tipografia serifada delicada.

## Color
- `--bg-deep`: #0a0507 (fundo quase preto, tom vinho)
- `--bg-glow`: #1c0a10 (glow radial central)
- `--rose-red`: #c8102e (vermelho da rosa)
- `--rose-deep`: #7a0a1c (sombra das pétalas)
- `--rose-highlight`: #ff4d6d (brilho/borda das pétalas)
- `--gold`: #e8c07d (acento quente, detalhes de texto)
- `--cream`: #f5 e9e0 (texto principal)
- `--muted`: rgba(245,233,224,0.6)

## Typography
- Display: **Cormorant Garamond** (serif elegante) — títulos, grande, weight 300–500, tracking amplo.
- Body/UI: **Poppins** — legendas, instruções, weight 300–400.
- Hierarquia por tamanho + peso leve. Line-height generoso. Letter-spacing amplo em títulos maiúsculos.

## Layout
- Full-screen canvas 3D (100vh) como palco.
- Overlay de UI mínimo: título no topo/centro, dica "arraste para girar" discreta embaixo, botão de som no canto.
- Texto em camadas sobre o canvas com fade-in escalonado no carregamento.

## Motion
- Load: fade-in escalonado (rosa aparece, título revela letra a letra / fade, dica surge por último).
- Rosa: respiração sutil (leve rotação/oscilação idle).
- Pétalas: partículas caindo continuamente, movimento suave.
- Câmera: OrbitControls (mouse), com damping suave; auto-rotação lenta quando ocioso.

## 3D Scene
- Rosa procedural: pétalas em espiral (múltiplas camadas de pétalas curvadas), miolo, caule com folhas.
- Material: physical, vermelho, leve subsurface/emissive nas bordas para brilho romântico.
- Iluminação: key light quente, rim light rosado, ambiente baixo. Fog para profundidade. Chão sutil/reflexo.
- Post: bloom suave (glow romântico).

## Audio
- Música ambiente romântica em loop. Autoplay silenciado com botão para ativar/desativar (respeita política de autoplay do navegador).

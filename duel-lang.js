import {names,translator} from './locales.js'

const duelText={
 series:'Wins|本次胜场|Victorias|Victoires|Siege|Vitórias|勝利数',
 keepKeys:'Keep your controls. Switch roles.|按键不变，交换角色。|Mismos botones, nuevos roles.|Gardez vos touches et changez de rôle.|Gleiche Tasten, neue Rollen.|Mantenham os botões e troquem de papel.|操作はそのまま、役割を交代。',
 practice:'vs CPU|电脑陪练|Contra CPU|Contre IA|Gegen CPU|Contra CPU|CPU対戦',
 duel:'Fish vs Knife|小鱼对菜刀|Pez vs cuchillo|Poisson vs lame|Fisch vs Messer|Peixe vs faca|魚 vs 包丁',
 playDuel:'Start duel|开始对战|A jugar|Jouer|Los geht’s|Jogar|対戦開始',
 seatFish:'Fish|小鱼|Pez|Poisson|Fisch|Peixe|魚',
 seatKnife:'Knife|菜刀|Cuchillo|Lame|Messer|Faca|包丁',
 jumpTo:'Jump|跳跃|Saltar|Sauter|Sprung|Pular|跳ぶ',
 strike:'Strike|落刀|Cortar|Couper|Schlag|Cortar|切る',
 swap:'Swap roles|交换角色|Cambiar roles|Inverser|Tauschen|Trocar papéis|役割交代',
 rematch:'Rematch|再战一场|Revancha|Rejouer|Revanche|Revanche|再戦',
 out:'Caught!|被抓住了！|¡Atrapado!|Attrapé !|Erwischt!|Pegou!|捕まった！',
 lived:'Escaped!|成功逃脱！|¡Escapó!|Échappé !|Entkommen!|Escapou!|逃げ切った！',
 wins:'wins!|获胜！|gana|gagne|gewinnt|venceu|の勝ち！',
 timeWin:'Longest survival|生存时间更长|Más tiempo|Meilleur temps|Länger überlebt|Mais tempo|生存時間で決着',
 hpWin:'More hearts left|剩余爱心更多|Más vidas|Plus de vies|Mehr Herzen|Mais vidas|残りライフで決着',
 twoHint:'Share one screen. Survive 12s, then swap roles.|同屏对决，撑过 12 秒后交换角色。|Una pantalla. Sobrevive 12 s y cambia de rol.|Un écran. Survis 12 s puis inversez les rôles.|Ein Gerät. 12 s überleben, dann tauschen.|Uma tela. Sobreviva 12 s e troque de papel.|同じ画面で12秒逃げて役割交代。',
 oneHint:'Play both roles against the CPU.|和电脑练习双方角色。|Prueba los dos roles contra la CPU.|Teste les deux rôles contre l’IA.|Beide Rollen gegen den Computer.|Jogue nos dois papéis contra a CPU.|CPU相手に両方の役を練習。',
 restock:'Full energy!|体力全满！|¡Energía llena!|Énergie à fond !|Volle Energie!|Energia cheia!|体力回復！',
 duelHint:'Jump out of the target. Two hits end the round.|跳出准星，命中两刀结束本局。|Esquiva la mira. Dos golpes terminan la ronda.|Évite la cible. Deux coups et la manche finit.|Aus dem Ziel springen. Zwei Treffer beenden die Runde.|Fuja da mira. Dois golpes encerram a rodada.|照準を避けよう。2回当たると終了。',
 duelHow:'Each pad picks the left, middle or right spot. P1 uses A S D and P2 uses ← ↓ →. The fish spends one charge per jump. Grab the lemon for a refill. The knife locks for 0.3s and hits the chosen destination. Two hits end a round. Swap roles and beat the other fish’s time. Hearts break ties.|两组键分别选左、中、右。P1 用 A S D，P2 用 ← ↓ →。鱼每跳消耗一格体力，吃柠檬回满。刀锁定后 0.3 秒落下，按鱼的落点判定。两次命中结束这一局。下一局换角色，比当鱼时谁撑得久，时间相同比爱心。|Elige izquierda, centro o derecha. P1 usa A S D y P2 ← ↓ →. Saltar cuesta una carga. El limón las repone. La hoja golpea el destino tras 0,3 s. Dos golpes terminan la ronda. Cambiad de rol y superad el tiempo rival. Las vidas desempatan.|Choisis gauche, milieu ou droite. P1 utilise A S D et P2 ← ↓ →. Chaque saut coûte une charge. Le citron recharge tout. La lame frappe la destination après 0,3 s. Deux coups terminent la manche. Inversez les rôles et battez le temps adverse. Les vies départagent.|Wähle links, Mitte oder rechts. P1 nutzt A S D und P2 ← ↓ →. Jeder Sprung kostet Energie. Die Zitrone lädt sie auf. Das Messer trifft das Sprungziel nach 0,3 s. Zwei Treffer beenden die Runde. Rollen tauschen und länger überleben. Bei Gleichstand zählen Herzen.|Escolha esquerda, centro ou direita. P1 usa A S D e P2 ← ↓ →. Cada pulo custa uma carga. O limão repõe tudo. A faca acerta o destino após 0,3 s. Dois golpes encerram a rodada. Troquem de papel e superem o tempo rival. Vidas desempatam.|左・中央・右を選択。P1は A S D、P2は ← ↓ →。ジャンプで体力を1つ消費。レモンで全回復。包丁は0.3秒後に着地先を狙う。2回当たると終了。役割を交代し、生存時間を競おう。同じならライフで勝負。'
}
export function duelTranslator(code){
 const normal=translator(code),i=Object.keys(names).indexOf(code)
 return k=>duelText[k]?.split('|')[i]||normal(k)
}
export const duelKeys=Object.keys(duelText)
